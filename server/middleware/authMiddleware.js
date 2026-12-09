import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import AppError from '../utils/AppError.js';

export const protectAdmin = async (req, res, next) => {
  try {
    let token = '';
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    }

    if (!token) {
      return next(new AppError('Authentication required. Please sign in.', 401));
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(new AppError('Server JWT configuration error', 500));
    }

    const decoded = jwt.verify(token, secret);
    const admin = await Admin.findById(decoded.id);

    if (!admin || !admin.isActive) {
      return next(new AppError('Account no longer active or not found.', 401));
    }

    if (decoded.tokenVersion !== admin.tokenVersion) {
      return next(new AppError('Session has expired. Please sign in again.', 401));
    }

    req.admin = admin;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid or expired authentication token.', 401));
    }
    return next(err);
  }
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.admin || !roles.includes(req.admin.role)) {
    return next(new AppError('Insufficient permissions for this operation.', 403));
  }
  return next();
};
