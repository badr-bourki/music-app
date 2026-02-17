import { verifyToken } from '../utils/token.js';
import { errorResponse } from '../utils/helpers.js';
import User from '../models/User.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null;

    if (!token) {
      return errorResponse(res, 'No token provided', 401);
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return errorResponse(res, 'Invalid or expired token', 401);
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return errorResponse(res, 'User not found', 401);
    }

    req.user = user;
    req.userId = decoded.userId;
    next();
  } catch (error) {
    errorResponse(res, error.message, 500);
  }
};

export const authorize = (roles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required', 401);
    }

    if (roles.length && !roles.includes(req.user.role)) {
      return errorResponse(res, 'Not authorized to access this resource', 403);
    }

    next();
  };
};

export const adminOnly = authorize(['admin']);
