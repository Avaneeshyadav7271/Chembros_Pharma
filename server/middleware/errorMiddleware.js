import multer from 'multer';
import AppError from '../utils/AppError.js';

export const notFoundHandler = (req, res, next) => {
  next(new AppError(`Endpoint not found: ${req.method} ${req.originalUrl}`, 404));
};

export const errorHandler = (err, req, res, next) => {
  const isProd = process.env.NODE_ENV === 'production';
  const isDev = process.env.NODE_ENV === 'development';

  let statusCode = 500;
  let message = 'Internal server error.';
  let errors = null;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Uploaded file exceeds maximum allowed size.';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Unexpected file upload field.';
    } else {
      message = 'File upload error.';
    }
  } else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON request body.';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier supplied.';
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'record';
    message = `A record with this ${duplicateField} already exists.`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    const details = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message
    }));
    message = details[0]?.message || 'Validation failed.';
    errors = details;
  } else if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err.statusCode && err.statusCode < 500) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (!isProd && err.message) {
    message = err.message;
  }

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('Server error:', {
      message: err.message,
      name: err.name,
      path: req.originalUrl,
      method: req.method,
      ...(isDev ? { stack: err.stack } : {})
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
    ...(isDev && statusCode >= 500 ? { stack: err.stack } : {})
  });
};
