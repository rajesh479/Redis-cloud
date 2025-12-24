const redisClient = require('./redisClient');

/**
 * Redis caching middleware
 * @param {Object} options - Configuration options
 * @param {number} options.ttl - Time to live in seconds (default: 180)
 * @param {string} options.keyPrefix - Cache key prefix (default: 'cache')
 */
function cacheMiddleware(options = {}) {
  const { ttl = 180, keyPrefix = 'cache' } = options;

  return async (req, res, next) => {
    // Generate cache key from request path
    const cacheKey = `${keyPrefix}:${req.originalUrl || req.url}`;

    try {
      // Check if Redis is connected
      if (!redisClient.isReady) {
        console.log('Redis not ready, skipping cache');
        return next();
      }

      // Try to get cached data
      const cachedData = await redisClient.get(cacheKey);

      if (cachedData) {
        console.log(`Cache HIT for ${cacheKey}`);
        return res.json(JSON.parse(cachedData));
      }

      console.log(`Cache MISS for ${cacheKey}`);

      // Cache miss - intercept response to cache it
      const originalJson = res.json.bind(res);

      res.json = function(data) {
        // Only cache successful responses
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // Store in Redis with TTL (fire and forget)
          redisClient.setEx(cacheKey, ttl, JSON.stringify(data))
            .then(() => {
              console.log(`Cached response for ${cacheKey} (TTL: ${ttl}s)`);
            })
            .catch(err => {
              console.error(`Failed to cache ${cacheKey}:`, err.message);
            });
        }

        // Call original json method
        return originalJson(data);
      };

      next();
    } catch (error) {
      // On any Redis error, log and proceed without caching
      console.error('Cache middleware error:', error.message);
      next();
    }
  };
}

module.exports = cacheMiddleware;
