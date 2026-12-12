import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import AppError from '../utils/AppError.js';
import { getEnvConfig } from '../config/env.js';
import { verifyCsrfProtection } from './securityMiddleware.js';
import { logSecurityEvent } from '../utils/securityLogger.js';

export const ADMIN_COOKIE_NAME = 'chembros_admin_jwt';
export const CSRF_COOKIE_NAME = 'chembros_csrf_token';
export const JWT_ISSUER = 'chembros-pharma-api';
export const JWT_AUDIENCE = 'chembros-pharma-admin';

export const protectAdmin = async (req, res, next) => {
  try {
    const token = req.cookies?.[ADMIN_COOKIE_NAME] || '';
    if (!token) {
      return next(new AppError('Authentication required. Please sign in.', 401));
    }

    const { jwtSecret } = getEnvConfig();
    const decoded = jwt.verify(token, jwtSecret, {
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE
    });

    const admin = await Admin.findById(decoded.id);
    if (!admin || !admin.isActive) {
      logSecurityEvent({ event: 'auth_inactive_or_missing_admin', level: 'warn', req });
      return next(new AppError('Account no longer active or not found.', 401));
    }

    if (decoded.tokenVersion !== admin.tokenVersion) {
      logSecurityEvent({
        event: 'auth_revoked_token_rejected',
        level: 'warn',
        req,
        adminId: admin._id
      });
      return next(new AppError('Session has expired. Please sign in again.', 401));
    }

    req.admin = admin;
    return verifyCsrfProtection(req, res, next);
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError' || err.name === 'NotBeforeError') {
      return next(new AppError('Invalid or expired authentication token.', 401));
    }
    return next(err);
  }
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.admin || !roles.includes(req.admin.role)) {
    logSecurityEvent({
      event: 'rbac_permission_denied',
      level: 'warn',
      req,
      details: { requiredRoles: roles, actualRole: req.admin?.role || 'none' }
    });
    return next(new AppError('Insufficient permissions for this operation.', 403));
  }
  return next();
};
