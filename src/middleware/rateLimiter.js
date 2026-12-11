const redis = require('../config/redis');

function rateLimiter({ limit = 20, windowMs = 60000 } = {}) {
  return async (req, res, next) => {
    try {
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const key = `ratelimit:shorten:${ip}`;
      const now = Date.now();
      const windowStart = now - windowMs;

      const pipeline = redis.pipeline();
      pipeline.zremrangebyscore(key, 0, windowStart); // Drop expired timestamps
      pipeline.zcard(key);                            // Count requests in current window
      pipeline.zadd(key, now, `${now}-${Math.random()}`);
      pipeline.expire(key, Math.ceil(windowMs / 1000) + 1);

      const results = await pipeline.exec();
      const currentCount = results[1][1] + 1;

      res.setHeader('X-RateLimit-Limit', limit);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, limit - currentCount));

      if (currentCount > limit) {
        return res.status(429).json({
          error: 'Too many requests. Please wait a minute before creating more links.',
        });
      }

      next();
    } catch (err) {
      console.error('Rate limiter error (failing open):', err.message);
      next();
    }
  };
}

module.exports = rateLimiter;