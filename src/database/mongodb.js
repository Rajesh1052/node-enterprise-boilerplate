import { MongoClient } from 'mongodb';
import { config } from '../config/index.js';
import logger from '../utils/logger.js';

let client;
let db;

export const connectMongoDB = async () => {
  try {
    client = new MongoClient(config.MONGODB_URI, {
      maxPoolSize: parseInt(config.MONGODB_MAX_POOL_SIZE, 10),
      // Retry connection logic is mostly handled by the native driver automatically,
      // but we add serverSelectionTimeoutMS to fail fast during initial connect if needed
      serverSelectionTimeoutMS: 5000,
    });

    await client.connect();
    db = client.db(config.MONGODB_DB_NAME);
    logger.info('✅ MongoDB connected successfully via Native Driver');
  } catch (error) {
    logger.error(`❌ MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

export const getMongoDB = () => {
  if (!db) {
    throw new Error('MongoDB database instance is not initialized');
  }
  return db;
};

export const getMongoClient = () => {
  if (!client) {
    throw new Error('MongoDB client is not initialized');
  }
  return client;
};
