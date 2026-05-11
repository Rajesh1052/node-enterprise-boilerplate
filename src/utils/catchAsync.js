/**
 * Wraps an async controller function to catch any unhandled promise rejections
 * and pass them to the express error handler middleware.
 */
export const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};
