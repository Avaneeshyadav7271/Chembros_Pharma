import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import AppError from '../utils/AppError.js';
import { getEnvConfig } from '../config/env.js';
import { sendPasswordResetEmail } from '../services/emailService.js';
import {
  ADMIN_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  JWT_AUDIENCE,
  JWT_ISSUER
} from '../middleware/authMiddleware.js';
import { logSecurityEvent } from '../utils/securityLogger.js';

const COOKIE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const shouldUseSecureCookies = (req) => {
  const { publicSiteUrl } = getEnvConfig();
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  return Boolean(
    req.secure ||
      req.headers['x-forwarded-proto'] === 'https' ||
      publicSiteUrl.startsWith('https://')
  );
};

const getCookieBaseOptions = (req) => {
  const { cookieSameSite } = getEnvConfig();
  const secure = shouldUseSecureCookies(req);
  const sameSite = cookieSameSite === 'none' && !secure ? 'lax' : cookieSameSite;
  return {
    path: '/',
    sameSite,
    secure
  };
};

const issueSessionCookies = (req, res, admin) => {
  const { jwtSecret, jwtExpiresIn } = getEnvConfig();
  const token = jwt.sign(
    {
      id: admin._id,
      role: admin.role,
      tokenVersion: admin.tokenVersion
    },
    jwtSecret,
    {
      expiresIn: jwtExpiresIn,
      algorithm: 'HS256',
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE
    }
  );

  const csrfToken = crypto.randomBytes(32).toString('hex');
  const baseOpts = getCookieBaseOptions(req);

  res.cookie(ADMIN_COOKIE_NAME, token, {
    ...baseOpts,
    httpOnly: true,
    maxAge: COOKIE_MAX_AGE_MS
  });

  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    ...baseOpts,
    httpOnly: false,
    maxAge: COOKIE_MAX_AGE_MS
  });

  return csrfToken;
};

const clearSessionCookies = (req, res) => {
  const baseOpts = getCookieBaseOptions(req);
  res.clearCookie(ADMIN_COOKIE_NAME, { ...baseOpts, httpOnly: true });
  res.clearCookie(CSRF_COOKIE_NAME, { ...baseOpts, httpOnly: false });
};

const formatAdminResponse = (admin) => ({
  id: admin._id,
  name: admin.name,
  email: admin.email,
  role: admin.role,
  lastLoginAt: admin.lastLoginAt
});

export const login = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const admin = await Admin.findOne({ email }).select('+password');

    if (!admin || !admin.isActive) {
      logSecurityEvent({ event: 'admin_login_failed', level: 'warn', req, details: { reason: 'unknown_or_inactive' } });
      return next(new AppError('Invalid email or password.', 401));
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      logSecurityEvent({ event: 'admin_login_failed', level: 'warn', req, adminId: admin._id, details: { reason: 'bad_password' } });
      return next(new AppError('Invalid email or password.', 401));
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const csrfToken = issueSessionCookies(req, res, admin);
    logSecurityEvent({ event: 'admin_login_success', level: 'info', req, adminId: admin._id });

    return res.json({
      success: true,
      csrfToken,
      admin: formatAdminResponse(admin)
    });
  } catch (err) {
    return next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    if (req.admin) {
      await Admin.findByIdAndUpdate(req.admin._id, { $inc: { tokenVersion: 1 } });
      logSecurityEvent({ event: 'admin_logout', level: 'info', req, adminId: req.admin._id });
    }
    clearSessionCookies(req, res);
    return res.json({
      success: true,
      message: 'Signed out successfully.'
    });
  } catch (err) {
    return next(err);
  }
};

export const getMe = async (req, res) => {
  let csrfToken = req.cookies?.[CSRF_COOKIE_NAME];
  if (!csrfToken) {
    csrfToken = crypto.randomBytes(32).toString('hex');
    res.cookie(CSRF_COOKIE_NAME, csrfToken, {
      ...getCookieBaseOptions(req),
      httpOnly: false,
      maxAge: COOKIE_MAX_AGE_MS
    });
  }

  return res.json({
    success: true,
    csrfToken,
    admin: formatAdminResponse(req.admin)
  });
};

export const updateProfile = async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.admin._id);
    if (!admin) {
      return next(new AppError('Admin account not found.', 404));
    }

    if (typeof req.body.name === 'string' && req.body.name.trim()) {
      admin.name = req.body.name.trim();
    }
    if (typeof req.body.email === 'string' && req.body.email.trim()) {
      const nextEmail = req.body.email.toLowerCase().trim();
      if (nextEmail !== admin.email) {
        const existing = await Admin.findOne({ email: nextEmail, _id: { $ne: admin._id } });
        if (existing) {
          return next(new AppError('Email address is already in use.', 409));
        }
        admin.email = nextEmail;
      }
    }

    await admin.save();
    logSecurityEvent({ event: 'admin_profile_updated', level: 'info', req, adminId: admin._id });

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      admin: formatAdminResponse(admin)
    });
  } catch (err) {
    return next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const currentPassword = typeof req.body.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';

    const admin = await Admin.findById(req.admin._id).select('+password');
    if (!admin) {
      return next(new AppError('Admin account not found.', 404));
    }

    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      logSecurityEvent({ event: 'admin_password_change_failed', level: 'warn', req, adminId: admin._id });
      return next(new AppError('Current password is incorrect.', 400));
    }

    admin.password = newPassword;
    admin.tokenVersion += 1;
    await admin.save();

    const csrfToken = issueSessionCookies(req, res, admin);
    logSecurityEvent({ event: 'admin_password_changed', level: 'info', req, adminId: admin._id });

    return res.json({
      success: true,
      message: 'Password updated successfully.',
      csrfToken
    });
  } catch (err) {
    return next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const admin = await Admin.findOne({ email, isActive: true });

    if (admin) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

      admin.resetPasswordToken = tokenHash;
      admin.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
      await admin.save({ validateBeforeSave: false });

      const { publicSiteUrl } = getEnvConfig();
      const resetUrl = `${publicSiteUrl.replace(/\/$/, '')}/admin/reset-password/${rawToken}`;

      try {
        await sendPasswordResetEmail({
          to: admin.email,
          name: admin.name,
          resetUrl
        });
      } catch (mailErr) {
        console.warn('Password reset email error:', mailErr.message);
      }
      logSecurityEvent({ event: 'admin_password_reset_requested', level: 'info', req, adminId: admin._id });
    }

    return res.json({
      success: true,
      message: 'If an administrator account exists for that email, reset instructions have been issued.'
    });
  } catch (err) {
    return next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const rawToken = String(req.params.token || req.body.token || '').trim();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!/^[0-9a-f]{64}$/i.test(rawToken)) {
      return next(new AppError('Invalid or expired password reset token.', 400));
    }

    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const admin = await Admin.findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
      isActive: true
    }).select('+resetPasswordToken +resetPasswordExpires');

    if (!admin) {
      logSecurityEvent({ event: 'admin_password_reset_invalid_token', level: 'warn', req });
      return next(new AppError('Invalid or expired password reset token.', 400));
    }

    admin.password = password;
    admin.resetPasswordToken = undefined;
    admin.resetPasswordExpires = undefined;
    admin.tokenVersion += 1;
    await admin.save();

    clearSessionCookies(req, res);
    logSecurityEvent({ event: 'admin_password_reset_completed', level: 'info', req, adminId: admin._id });

    return res.json({
      success: true,
      message: 'Password has been reset successfully. You can now sign in.'
    });
  } catch (err) {
    return next(err);
  }
};
