export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.statusCode || (err.name === 'ValidationError' ? 400 : err.code === 11000 ? 409 : 500);
  res.status(status).json({
    message: status === 500 ? 'An unexpected server error occurred' : (err.message || 'Request failed'),
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
}
