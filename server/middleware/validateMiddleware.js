import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

export const validateRequest = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }
  const formatted = result.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg
  }));
  return next(new AppError(formatted[0]?.message || 'Invalid input data', 400, formatted));
};
