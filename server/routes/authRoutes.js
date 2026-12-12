import express from 'express';
import { body } from 'express-validator';
import {
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword
} from '../controllers/authController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

const strongPasswordRule = (fieldName = 'password') =>
  body(fieldName)
    .isString()
    .isLength({ min: 10, max: 72 })
    .withMessage('Password must be between 10 and 72 characters long.')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter.')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter.')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one digit.')
    .matches(/[^A-Za-z0-9]/)
    .withMessage('Password must contain at least one special character.');

router.post(
  '/login',
  authLimiter,
  [
    body('email').isString().trim().isEmail().withMessage('Valid email is required.'),
    body('password').isString().notEmpty().isLength({ max: 72 }).withMessage('Password is required.')
  ],
  validateRequest,
  login
);

router.post('/logout', protectAdmin, logout);
router.get('/me', protectAdmin, getMe);

router.put(
  '/profile',
  protectAdmin,
  [
    body('name').optional().isString().trim().isLength({ min: 1, max: 120 }).withMessage('Name must be between 1 and 120 characters.'),
    body('email').optional().isString().trim().isEmail().withMessage('Valid email is required.')
  ],
  validateRequest,
  updateProfile
);

router.put(
  '/change-password',
  protectAdmin,
  [
    body('currentPassword').isString().notEmpty().isLength({ max: 72 }).withMessage('Current password is required.'),
    strongPasswordRule('newPassword')
  ],
  validateRequest,
  changePassword
);

router.post(
  '/forgot-password',
  authLimiter,
  [body('email').isString().trim().isEmail().withMessage('Valid email is required.')],
  validateRequest,
  forgotPassword
);

router.post(
  '/reset-password',
  authLimiter,
  [
    body('token').isString().trim().matches(/^[0-9a-f]{64}$/i).withMessage('Valid reset token is required.'),
    strongPasswordRule('password')
  ],
  validateRequest,
  resetPassword
);

router.post(
  '/reset-password/:token',
  authLimiter,
  [strongPasswordRule('password')],
  validateRequest,
  resetPassword
);

export default router;
