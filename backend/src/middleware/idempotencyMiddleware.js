const { redisClient } = require('../config/redis');

const idempotencyMiddleware = async (req, res, next) => {
  const key = req.headers['idempotency-key'];

  if (!key) {
    return res.status(400).json({ success: false, error: 'idempotency-key header is required' });
  }

  try {
    const cachedResponse = await redisClient.get(`idempotency:${key}`);
    
    if (cachedResponse) {
      return res.status(200).json(JSON.parse(cachedResponse));
    }

    req.idempotencyKey = key;
    next();
  } catch (error) {
    // If Redis fails, we should still proceed but log the error
    console.error('Idempotency middleware error:', error);
    req.idempotencyKey = key;
    next();
  }
};

module.exports = idempotencyMiddleware;
