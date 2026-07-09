export function notFoundHandler(req, res, next) {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
}

export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  console.error(`[error] ${req.method} ${req.originalUrl} —`, err.message);
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Internal server error' : err.message,
  });
}