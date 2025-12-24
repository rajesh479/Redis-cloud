const redis = require('redis');

// Create Redis client
const client = redis.createClient({
  username: 'default',
  password: process.env.REDIS_PASSWORD, 
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 18260,
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        console.error('Max Redis reconnection attempts reached');
        return new Error('Max reconnection attempts reached');
      }
      // Exponential backoff: 50ms, 100ms, 150ms, etc.
      return Math.min(retries * 50, 500);
    }
  }
});

// Event handlers
client.on('connect', () => {
  console.log('Connected to Redis');
});

client.on('error', (err) => {
  console.error('Redis error:', err.message);
});

client.on('reconnecting', () => {
  console.log('Reconnecting to Redis...');
});

// Auto-connect on module load
client.connect().catch(err => {
  console.error('Failed to connect to Redis:', err.message);
  console.log('Application will continue without caching');
});

module.exports = client;
