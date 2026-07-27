const Redis = require('ioredis');
const logger = require('../utils/logger');

let redisClient;

class InMemoryRedis {
  constructor() {
    this.store = new Map();
  }

  async get(key) {
    const item = this.store.get(key);
    if (!item) return null;
    if (item.expiresAt && Date.now() > item.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return item.value;
  }

  async set(key, value, mode, ttl) {
    let expiresAt = null;
    if (mode === 'EX' && ttl) {
      expiresAt = Date.now() + ttl * 1000;
    }
    this.store.set(key, { value, expiresAt });
    return 'OK';
  }

  async del(key) {
    this.store.delete(key);
    return 1;
  }
}

if (process.env.REDIS_URL && process.env.NODE_ENV !== 'test') {
  let hasFallenBack = false;
  const inMemory = new InMemoryRedis();

  const realRedis = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: 1,
    retryStrategy(times) {
      if (times > 1) return null;
      return null;
    },
    enableOfflineQueue: false
  });

  realRedis.on('error', () => {
    if (!hasFallenBack) {
      hasFallenBack = true;
      logger.info('Redis server not available. Using built-in In-Memory Cache for local dev.');
      try { realRedis.disconnect(); } catch (e) {}
    }
  });

  realRedis.on('connect', () => {
    logger.info('Connected to Redis server.');
  });

  // Proxy wrapper so calls dynamically use in-memory store if connection fails
  redisClient = {
    get: (key) => hasFallenBack ? inMemory.get(key) : realRedis.get(key).catch(() => inMemory.get(key)),
    set: (key, val, mode, ttl) => hasFallenBack ? inMemory.set(key, val, mode, ttl) : realRedis.set(key, val, mode, ttl).catch(() => inMemory.set(key, val, mode, ttl)),
    del: (key) => hasFallenBack ? inMemory.del(key) : realRedis.del(key).catch(() => inMemory.del(key))
  };
} else {
  logger.info('Using built-in In-Memory Cache (REDIS_URL not set).');
  redisClient = new InMemoryRedis();
}

module.exports = { redisClient };
