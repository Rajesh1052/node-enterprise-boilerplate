import helmet from 'helmet';
import hpp from 'hpp';
import mongoSanitize from 'express-mongo-sanitize';
import cors from 'cors';

export const configureSecurity = (app) => {
  // Implement CORS
  app.use(cors());
  app.options(/(.*)/, cors());

  // Set security HTTP headers
  app.use(helmet());

  // Workaround for Express 5: req.query is a getter, but mongoSanitize tries to assign to it.
  app.use((req, res, next) => {
    if (req.query) {
      Object.defineProperty(req, 'query', {
        value: req.query,
        writable: true,
        enumerable: true,
        configurable: true,
      });
    }
    next();
  });

  // Data sanitization against NoSQL query injection
  app.use(mongoSanitize());

  // Prevent parameter pollution
  app.use(hpp({
    whitelist: [
      // Example allowed duplicate parameters
      // 'sort', 'page', 'limit'
    ],
  }));

  // Additional security best practices can be added here
};
