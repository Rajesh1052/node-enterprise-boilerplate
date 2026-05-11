import { Worker } from 'bullmq';
import { config } from '../config/index.js';
import logger from '../utils/logger.js';

const processEmailJob = async (job) => {
  logger.info(`Processing email job for: ${job.data.to}`);
  await new Promise((resolve) => setTimeout(resolve, 2000));
  logger.info(`Email successfully sent to: ${job.data.to}`);
};

export const initEmailWorker = () => {
  if (!config.ENABLE_REDIS) {
    logger.warn('Email Worker not initialized because Redis is disabled.');
    return;
  }

  const connection = {
    host: config.REDIS_HOST,
    port: parseInt(config.REDIS_PORT, 10),
    password: config.REDIS_PASSWORD || undefined,
  };

  const worker = new Worker('EmailQueue', processEmailJob, { connection });

  worker.on('completed', (job) => {
    logger.info(`Job ${job.id} has completed!`);
  });

  worker.on('failed', (job, err) => {
    logger.error(`Job ${job.id} has failed with ${err.message}`);
  });

  logger.info('✅ Email Worker initialized and listening for jobs');
};
