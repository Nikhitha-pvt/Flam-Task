/**
 * Centralized Error Handling Middleware for Express.
 * Formats meaningful error responses for 400, 429, 500, 503, 504 status codes.
 */
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'An unexpected error occurred on the server.';

  console.error(`[Error Handler] ${statusCode} - ${message}`);

  res.status(statusCode).json({
    error: {
      status: statusCode,
      message: message,
    },
  });
};
