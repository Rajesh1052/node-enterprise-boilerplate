import { Queue } from 'bullmq';
import { config } from '../config/index.js';
import logger from '../utils/logger.js';

let emailQueue;

if (config.ENABLE_REDIS) {
  const connection = {
    host: config.REDIS_HOST,
    port: parseInt(config.REDIS_PORT, 10),
    password: config.REDIS_PASSWORD || undefined,
  };

  emailQueue = new Queue('EmailQueue', { connection });
  logger.info('✅ Email Queue initialized');
} else {
  // Mock queue if Redis is disabled
  emailQueue = {
    add: async () => logger.warn('Email Queue is disabled. Job skipped.'),
  };
}

export { emailQueue };

export const addEmailJob = async (emailData) => {
  await emailQueue.add('sendEmail', emailData, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
  });
  logger.info(`Job added to email queue: ${emailData.to}`);
};
