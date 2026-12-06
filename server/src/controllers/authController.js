import crypto from 'crypto';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { signAuthToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function serializeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    defaultAddress: user.defaultAddress,
    createdAt: user.createdAt
  };
}

export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return next(new AppError('An account with this email already exists.', 409));
  }

  const user = await User.create({
    name,
    email,
    passwordHash: password,
    phone: phone || '',
    role: 'customer'
  });

  const token = signAuthToken(user);
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Welcome to ADKart! Account created successfully.',
    token,
    user: serializeUser(user)
  });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    '+passwordHash +password'
  );
  if (!user) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (!user.passwordHash && !user.password) {
    return next(
      new AppError(
        'Password login is unavailable for this account. Please use Forgot Password to set a password.',
        401
      )
    );
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (user.isActive === false) {
    return next(new AppError('This account has been deactivated. Contact support.', 403));
  }

  const token = signAuthToken(user);
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    token,
    user: serializeUser(user)
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Signed out successfully.'
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('defaultAddress');
  res.status(200).json({
    success: true,
    user: serializeUser(user)
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const updates = {};
  if (name !== undefined) updates.name = name;
  if (phone !== undefined) updates.phone = phone;

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true
  }).populate('defaultAddress');

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: serializeUser(user)
  });
});

export const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash +password');

  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect.', 400));
  }

  user.passwordHash = newPassword;
  await user.save({ validateModifiedOnly: true });

  const token = signAuthToken(user);
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
    token
  });
});

export function hashResetToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

export const forgotPassword = asyncHandler(async (req, res) => {
  const email = req.body.email.toLowerCase().trim();
  const user = await User.findOne({ email, isActive: { $ne: false } });

  let devResetPath = null;
  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordTokenHash = hashResetToken(rawToken);
    user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const resetPath = `/reset-password?token=${rawToken}`;
    if (env.nodeEnv !== 'production') {
      devResetPath = resetPath;
      const clientOrigin = env.clientOrigins[0] || 'http://localhost:5173';
      console.log(`[AUTH] Password reset link for ${email}: ${clientOrigin}${resetPath}`);
    }
  }

  res.status(200).json({
    success: true,
    message: 'If an account exists for this email, a password reset link has been generated (valid for 15 minutes).',
    ...(devResetPath ? { devResetPath } : {})
  });
});

export const resetPassword = asyncHandler(async (req, res, next) => {
  const { token, newPassword } = req.body;
  const tokenHash = hashResetToken(token);

  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() },
    isActive: { $ne: false }
  }).select('+passwordHash +password +resetPasswordTokenHash +resetPasswordExpiresAt');

  if (!user) {
    return next(new AppError('Invalid or expired password reset link.', 400));
  }

  user.passwordHash = newPassword;
  user.resetPasswordTokenHash = null;
  user.resetPasswordExpiresAt = null;
  await user.save({ validateModifiedOnly: true });

  res.status(200).json({
    success: true,
    message: 'Password reset successfully. Please sign in with your new password.'
  });
});
