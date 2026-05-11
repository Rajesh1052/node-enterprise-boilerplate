import { AppError } from '../utils/AppError.js';

export const validate = (schema) => (req, res, next) => {
  try {
    // Validate req.body, req.query, and req.params against the schema
    const validData = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    // Optionally replace req properties with the validated (and possibly transformed) data
    req.body = validData.body;
    req.query = validData.query;
    req.params = validData.params;

    next();
  } catch (error) {
    // Collect all Zod errors and pass them to our error handler
    const errorMessages = error.errors.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join(', ');
    next(new AppError(`Validation failed: ${errorMessages}`, 400));
  }
};
