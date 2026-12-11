const multer = require('multer');
const ApiError = require('../utils/ApiError');

function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Uploaded file exceeds the 5MB size limit.';
    } else {
      message = err.message;
    }
  }

  // Handle Prisma known errors cleanly
  if (err.code === 'P2002') {
    statusCode = 409;
    const targets = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'field';
    message = `A record with that ${targets} already exists.`;
  } else if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Invalid reference: related record does not exist or cannot be modified.';
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Requested record was not found.';
  }

  if (process.env.NODE_ENV !== 'production' && statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
}

module.exports = { notFoundHandler, errorHandler };
