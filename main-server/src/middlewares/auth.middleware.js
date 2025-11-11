import { verifyToken } from '../config/jwt.js';
import User from '../models/user.model.js';
import { HTTP_STATUS, ERROR_MESSAGES, ROLES } from '../config/constants.js';
import { errorResponse } from '../utils/response.js';

/**
 * Protect routes - verify JWT token
 */
export const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return errorResponse(res, HTTP_STATUS.UNAUTHORIZED, 'Not authorized to access this route');
    }

    try {
      // Verify token
      const decoded = verifyToken(token);

      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return errorResponse(res, HTTP_STATUS.UNAUTHORIZED, 'User not found');
      }

      // Check if user is active
      if (req.user.status !== 'active') {
        return errorResponse(res, HTTP_STATUS.FORBIDDEN, 'Account is not active');
      }

      next();
    } catch (error) {
      return errorResponse(res, HTTP_STATUS.UNAUTHORIZED, error.message);
    }
  } catch (error) {
    return errorResponse(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, error.message);
  }
};

/**
 * Authorize specific roles
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res,
        HTTP_STATUS.FORBIDDEN,
        `User role '${req.user.role}' is not authorized to access this route`
      );
    }
    next();
  };
};

/**
 * Check if user is business owner
 */
export const isBusinessOwner = async (req, res, next) => {
  try {
    const businessId = req.params.id || req.params.businessId;
    
    if (!businessId) {
      return errorResponse(res, HTTP_STATUS.BAD_REQUEST, 'Business ID is required');
    }

    const Business = (await import('../models/business.model.js')).default;
    const business = await Business.findById(businessId);

    if (!business) {
      return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Business not found');
    }

    // Check if user is owner or admin
    if (business.ownerId.toString() !== req.user.id && req.user.role !== ROLES.ADMIN) {
      return errorResponse(
        res,
        HTTP_STATUS.FORBIDDEN,
        'Not authorized to perform this action'
      );
    }

    req.business = business;
    next();
  } catch (error) {
    return errorResponse(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, error.message);
  }
};

/**
 * Optional authentication - doesn't fail if no token
 */
export const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      try {
        const decoded = verifyToken(token);
        req.user = await User.findById(decoded.id).select('-password');
      } catch (error) {
        // Token invalid, but continue without user
        req.user = null;
      }
    }

    next();
  } catch (error) {
    next();
  }
};
