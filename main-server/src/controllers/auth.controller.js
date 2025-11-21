import User from '../models/user.model.js';
import { generateTokenResponse } from '../config/jwt.js';
import { successResponse, errorResponse, createdResponse } from '../utils/response.js';
import { HTTP_STATUS, SUCCESS_MESSAGES, ERROR_MESSAGES } from '../config/constants.js';
import { asyncHandler } from '../middlewares/error.middleware.js';

/**
 * @desc    Register new user
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role } = req.body;

  // Check if user already exists
  const userExists = await User.findOne({ $or: [{ email }, { phone }] });

  if (userExists) {
    return errorResponse(res, HTTP_STATUS.CONFLICT, ERROR_MESSAGES.USER_EXISTS);
  }

  // Create user
  const user = await User.create({
    name,
    email,
    phone,
    password,
    role,
  });

  // Generate token
  const { token, cookieOptions } = generateTokenResponse(user);

  // Set cookie
  res.cookie('token', token, cookieOptions);

  // Send response
  return createdResponse(
    res,
    {
      user: user.toJSON(),
      token,
    },
    SUCCESS_MESSAGES.REGISTER_SUCCESS
  );
});

/**
 * @desc    Login user
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { email, phone, password } = req.body;

  // Trim whitespace from inputs
  const trimmedEmail = email?.trim();
  const trimmedPhone = phone?.trim();

  // Find user by email or phone
  // If email doesn't contain @, treat it as a simple username and append @indiafind.com
  const emailToSearch = trimmedEmail && !trimmedEmail.includes('@') ? `${trimmedEmail}@indiafind.com` : trimmedEmail;
  
  const user = await User.findOne({
    $or: [{ email: emailToSearch }, { phone: trimmedPhone }],
  }).select('+password');

  if (!user) {
    return errorResponse(res, HTTP_STATUS.UNAUTHORIZED, ERROR_MESSAGES.INVALID_CREDENTIALS);
  }

  // Check password
  const isPasswordMatch = await user.matchPassword(password);

  if (!isPasswordMatch) {
    return errorResponse(res, HTTP_STATUS.UNAUTHORIZED, ERROR_MESSAGES.INVALID_CREDENTIALS);
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  // Generate token
  const { token, cookieOptions } = generateTokenResponse(user);

  // Set cookie
  res.cookie('token', token, cookieOptions);

  // Send response
  return successResponse(
    res,
    {
      user: user.toJSON(),
      token,
    },
    SUCCESS_MESSAGES.LOGIN_SUCCESS
  );
});

/**
 * @desc    Get current user profile
 * @route   GET /api/v1/auth/me
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('businessId');

  return successResponse(res, { user }, 'Profile fetched successfully');
});

/**
 * @desc    Update user profile
 * @route   PUT /api/v1/auth/me
 * @access  Private
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const fieldsToUpdate = {
    name: req.body.name,
    phone: req.body.phone,
    avatar: req.body.avatar,
  };

  // Remove undefined fields
  Object.keys(fieldsToUpdate).forEach(
    (key) => fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
  );

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true,
  });

  return successResponse(res, { user }, 'Profile updated successfully');
});

/**
 * @desc    Change password
 * @route   PUT /api/v1/auth/change-password
 * @access  Private
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user.id).select('+password');

  // Check current password
  const isMatch = await user.matchPassword(currentPassword);

  if (!isMatch) {
    return errorResponse(res, HTTP_STATUS.UNAUTHORIZED, 'Current password is incorrect');
  }

  // Update password
  user.password = newPassword;
  await user.save();

  return successResponse(res, null, 'Password changed successfully');
});

/**
 * @desc    Logout user
 * @route   POST /api/v1/auth/logout
 * @access  Private
 */
export const logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  return successResponse(res, null, SUCCESS_MESSAGES.LOGOUT_SUCCESS);
});
