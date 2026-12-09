import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import AppError from '../utils/AppError.js';
import { sendPasswordResetEmail } from '../services/emailService.js';

const signToken = (admin) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError('Server JWT configuration error', 500);
  }
  return jwt.sign(
    {
      id: admin._id,
      role: admin.role,
      tokenVersion: admin.tokenVersion
    },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};

const formatAdminResponse = (admin) => ({
  id: admin._id,
  name: admin.name,
  email: admin.email,
  role: admin.role,
  lastLoginAt: admin.lastLoginAt,
  notificationPreferences: admin.notificationPreferences
});

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() }).select('+password');

    if (!admin || !admin.isActive) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid email or password.', 401));
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signToken(admin);
    return res.json({
      success: true,
      token,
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
    }
    return res.json({
      success: true,
      message: 'Signed out successfully.'
    });
  } catch (err) {
    return next(err);
  }
};

export const getMe = async (req, res) => {
  return res.json({
    success: true,
    admin: formatAdminResponse(req.admin)
  });
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, email, notificationPreferences } = req.body;
    const admin = await Admin.findById(req.admin._id);
    if (!admin) {
      return next(new AppError('Admin account not found.', 404));
    }

    if (name) admin.name = name;
    if (email && email.toLowerCase() !== admin.email) {
      const existing = await Admin.findOne({ email: email.toLowerCase(), _id: { $ne: admin._id } });
      if (existing) {
        return next(new AppError('Email address is already in use.', 409));
      }
      admin.email = email.toLowerCase();
    }
    if (notificationPreferences && typeof notificationPreferences === 'object') {
      admin.notificationPreferences = {
        ...admin.notificationPreferences,
        ...notificationPreferences
      };
    }

    await admin.save();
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
    const { currentPassword, newPassword } = req.body;
    const admin = await Admin.findById(req.admin._id).select('+password');
    if (!admin) {
      return next(new AppError('Admin account not found.', 404));
    }

    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      return next(new AppError('Current password is incorrect.', 400));
    }

    admin.password = newPassword;
    admin.tokenVersion += 1;
    await admin.save();

    const token = signToken(admin);
    return res.json({
      success: true,
      message: 'Password updated successfully.',
      token
    });
  } catch (err) {
    return next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim(), isActive: true });

    if (admin) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

      admin.resetPasswordToken = tokenHash;
      admin.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
      await admin.save({ validateBeforeSave: false });

      const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
      const resetUrl = `${clientUrl}/admin/reset-password/${rawToken}`;

      try {
        await sendPasswordResetEmail({
          to: admin.email,
          name: admin.name,
          resetUrl
        });
      } catch (mailErr) {
        console.warn('Password reset email error:', mailErr.message);
      }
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
    const rawToken = req.params.token || req.body.token;
    const { password } = req.body;

    if (!rawToken) {
      return next(new AppError('Reset token is required.', 400));
    }

    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const admin = await Admin.findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
      isActive: true
    }).select('+resetPasswordToken +resetPasswordExpires');

    if (!admin) {
      return next(new AppError('Invalid or expired password reset token.', 400));
    }

    admin.password = password;
    admin.resetPasswordToken = undefined;
    admin.resetPasswordExpires = undefined;
    admin.tokenVersion += 1;
    await admin.save();

    return res.json({
      success: true,
      message: 'Password has been reset successfully. You can now sign in.'
    });
  } catch (err) {
    return next(err);
  }
};
