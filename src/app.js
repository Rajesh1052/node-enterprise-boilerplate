import express from 'express';
import client from 'prom-client';
import pinoHttp from 'pino-http';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import logger from './utils/logger.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { AppError } from './utils/AppError.js';
import { configureSecurity } from './middlewares/security.js';
import { globalLimiter } from './middlewares/rateLimiter.js';
import { sendResponse } from './utils/apiResponse.js';
import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/users/users.routes.js';
import swaggerUi from 'swagger-ui-express';
import yaml from 'yamljs';

const app = express();

// Initialize prometheus default metrics
client.collectDefaultMetrics();

// Set security headers & CORS
configureSecurity(app);

// Request Logging using Pino
app.use(
  pinoHttp({
    logger,
    customLogLevel: (req, res, err) => {
      if (res.statusCode >= 400 && res.statusCode < 500) return 'warn';
      if (res.statusCode >= 500 || err) return 'error';
      return 'info';
    },
    autoLogging: {
      ignore: (req) => req.url === '/health' || req.url === '/metrics', // Don't spam health/metrics logs
    },
  })
);

// Limit requests from same API
app.use('/api', globalLimiter);

// Body parser, reading data from body into req.body
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Cookie parser
app.use(cookieParser());

// Compression
app.use(compression());

// Request ID middleware (Pino automatically adds req.id, this exposes it to response)
app.use((req, res, next) => {
  res.setHeader('X-Request-Id', req.id);
  next();
});

// --- ROUTES ---

// Health Check Endpoint
app.get('/health', (req, res) => {
  sendResponse(res, 200, 'Server is healthy', {
    uptime: process.uptime(),
    timestamp: Date.now(),
  });
});

// Metrics Endpoint
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', client.register.contentType);
    res.end(await client.register.metrics());
  } catch (error) {
    res.status(500).end(error.message);
  }
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);

// Swagger Documentation
const swaggerDocument = yaml.load('./swagger.yaml');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Handle undefined routes
app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handling Middleware
app.use(errorHandler);

export default app;
