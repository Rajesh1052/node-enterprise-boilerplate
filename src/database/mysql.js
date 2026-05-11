import mysql from 'mysql2/promise';
import { config } from '../config/index.js';
import logger from '../utils/logger.js';

let pool;

export const connectMySQL = async () => {
  try {
    pool = mysql.createPool({
      host: config.MYSQL_HOST,
      port: parseInt(config.MYSQL_PORT, 10),
      user: config.MYSQL_USER,
      password: config.MYSQL_PASSWORD,
      database: config.MYSQL_DATABASE,
      connectionLimit: parseInt(config.MYSQL_POOL_LIMIT, 10),
      waitForConnections: true,
      queueLimit: 0,
    });

    // Test the connection
    const connection = await pool.getConnection();
    logger.info('✅ MySQL connected successfully');
    connection.release();
  } catch (error) {
    logger.error(`❌ MySQL connection failed: ${error.message}`);
    process.exit(1);
  }
};

export const getMySQLPool = () => {
  if (!pool) {
    throw new Error('MySQL pool is not initialized');
  }
  return pool;
};
