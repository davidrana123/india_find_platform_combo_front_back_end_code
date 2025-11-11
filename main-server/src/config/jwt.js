import jwt from 'jsonwebtoken';

/**
 * Generate JWT Token
 * @param {Object} payload - Data to encode in token
 * @param {String} expiresIn - Token expiration time
 * @returns {String} JWT token
 */
export const signToken = (payload, expiresIn = process.env.JWT_EXPIRE || '7d') => {
  try {
    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn,
    });
  } catch (error) {
    throw new Error(`Error signing token: ${error.message}`);
  }
};

/**
 * Verify JWT Token
 * @param {String} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired');
    }
    if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    }
    throw new Error(`Error verifying token: ${error.message}`);
  }
};

/**
 * Decode JWT Token without verification
 * @param {String} token - JWT token to decode
 * @returns {Object} Decoded token payload
 */
export const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    throw new Error(`Error decoding token: ${error.message}`);
  }
};

/**
 * Generate token and set cookie options
 * @param {Object} user - User object
 * @returns {Object} Token and cookie options
 */
export const generateTokenResponse = (user) => {
  const token = signToken({ id: user._id, role: user.role });
  
  const cookieOptions = {
    expires: new Date(
      Date.now() + (process.env.JWT_COOKIE_EXPIRE || 7) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  };

  return { token, cookieOptions };
};
