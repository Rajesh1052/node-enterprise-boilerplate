import app from './app.js';
import { config } from './config/index.js';
import logger from './utils/logger.js';
// Import DB connections
import { connectMySQL } from './database/mysql.js';
import { connectMongoDB } from './database/mongodb.js';
import { connectRedis } from './database/redis.js';
import { initEmailWorker } from './jobs/emailJob.js';

let server;

// Handle uncaught exceptions before we do anything else
process.on('uncaughtException', (err) => {
  logger.fatal('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  logger.fatal(err.name, err.message, err.stack);
  process.exit(1);
});

const startServer = async () => {
  try {
    // Database Connections
    await connectMySQL();
    await connectMongoDB();
    
    if (config.ENABLE_REDIS) {
      await connectRedis();
      initEmailWorker();
    } else {
      logger.info('⚠️ Redis and background workers are disabled via ENABLE_REDIS');
    }

    server = app.listen(config.PORT, config.HOST, () => {
      logger.info(`✅ Server running on http://${config.HOST}:${config.PORT} in ${config.NODE_ENV} mode`);
    });
  } catch (error) {
    logger.error('Error starting server', error);
    process.exit(1);
  }
};

startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.fatal('UNHANDLED REJECTION! 💥 Shutting down...');
  logger.fatal(err.name, err.message, err.stack);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});

// Handle graceful shutdown for SIGTERM and SIGINT
const gracefulShutdown = () => {
  logger.info('Received kill signal, shutting down gracefully...');
  if (server) {
    server.close(() => {
      logger.info('Closed out remaining connections.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }

  // Force close after 10 seconds
  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
