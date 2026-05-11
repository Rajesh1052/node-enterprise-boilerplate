import { createClient } from 'redis';
import { config } from '../config/index.js';
import logger from '../utils/logger.js';

let redisClient;

export const connectRedis = async () => {
  try {
    const url = config.REDIS_PASSWORD
      ? `redis://:${config.REDIS_PASSWORD}@${config.REDIS_HOST}:${config.REDIS_PORT}`
      : `redis://${config.REDIS_HOST}:${config.REDIS_PORT}`;

    redisClient = createClient({ url });

    redisClient.on('error', (err) => logger.error(`Redis Client Error: ${err}`));
    redisClient.on('connect', () => logger.info('✅ Redis connected successfully'));

    await redisClient.connect();
  } catch (error) {
    logger.error(`❌ Redis connection failed: ${error.message}`);
    process.exit(1);
  }
};

export const getRedisClient = () => {
  if (!redisClient) {
    throw new Error('Redis client is not initialized');
  }
  return redisClient;
};
