import pino from 'pino';
import { config } from '../config/index.js';

const isDev = config.NODE_ENV === 'development';

const logger = pino({
  level: config.LOG_LEVEL || 'info',
  transport: isDev
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      }
    : undefined, // JSON output for production
});

export default logger;
