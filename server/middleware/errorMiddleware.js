/**
 * Not-Found Middleware (404)
 * Catches unmatched API routes and forwards a clean 404 error.
 */
export function notFound(req, res, next) {
  res.status(404).json({
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Central Error-Handling Middleware
 * Sends consistent JSON error responses without exposing stack traces or internal details.
 */
export function errorHandler(err, req, res, next) {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = 'An unexpected server error occurred. Please try again.';

  if (err && err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier format.';
  } else if (err && err.code === 11000) {
    statusCode = 409;
    message = 'A record with this unique value already exists.';
  } else if (err && err.name === 'ValidationError') {
    statusCode = 400;
    const firstError = Object.values(err.errors || {})[0];
    message = firstError ? firstError.message : 'Invalid input data.';
  } else if (err && err.statusCode && err.message) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err && err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON format in request body.';
  }

  if (statusCode >= 500) {
    console.error('[QueueLite Server Error]:', err?.message || err);
  }

  res.status(statusCode).json({
    message,
  });
}
