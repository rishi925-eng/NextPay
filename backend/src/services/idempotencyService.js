const { redisClient } = require('../config/redis');
const logger = require('../utils/logger');

const checkIdempotency = async (key) => {
  try {
    const data = await redisClient.get(`idempotency:${key}`);
    if (data) {
      return JSON.parse(data);
    }
    return null;
  } catch (error) {
    logger.error('Error checking idempotency', error);
    return null;
  }
};

const setIdempotency = async (key, data, ttlSeconds = 86400) => {
  try {
    await redisClient.set(`idempotency:${key}`, JSON.stringify(data), 'EX', ttlSeconds);
  } catch (error) {
    logger.error('Error setting idempotency', error);
  }
};

module.exports = { checkIdempotency, setIdempotency };
