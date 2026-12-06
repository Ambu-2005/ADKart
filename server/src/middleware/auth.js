import { User } from '../models/index.js';
import { verifyAuthToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.adkart_token) {
    return req.cookies.adkart_token;
  }
  return null;
}

export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next(new AppError('Authentication required. Please sign in.', 401));
  }

  const decoded = verifyAuthToken(token);
  const user = await User.findById(decoded.sub);
  if (!user || user.isActive === false) {
    return next(new AppError('Account not found or deactivated.', 401));
  }

  req.user = user;
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = verifyAuthToken(token);
    const user = await User.findById(decoded.sub);
    if (user && user.isActive !== false) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens on public product views
  }
  next();
});

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    next();
  };
}
