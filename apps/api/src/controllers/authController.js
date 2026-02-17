import User from '../models/User.js';
import { generateToken, generateTokenWithExpiry } from '../utils/token.js';
import { asyncHandler, AppError, successResponse, errorResponse } from '../utils/helpers.js';

export const register = asyncHandler(async (req, res) => {
  const { email, username, password, displayName } = req.body;

  // Validation
  if (!email || !username || !password) {
    return errorResponse(res, 'Email, username, and password are required', 400);
  }

  // Check if user already exists
  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser) {
    return errorResponse(res, 'Email or username already in use', 409);
  }

  // Create new user
  const user = new User({
    email,
    username,
    password,
    displayName: displayName || username,
  });

  await user.save();

  // Generate token
  const token = generateToken(user._id);

  successResponse(
    res,
    {
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
      },
      token,
    },
    'User registered successfully',
    201
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return errorResponse(res, 'Email and password are required', 400);
  }

  // Find user and include password
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return errorResponse(res, 'Invalid email or password', 401);
  }

  // Check password
  const isPasswordValid = await user.matchPassword(password);
  if (!isPasswordValid) {
    return errorResponse(res, 'Invalid email or password', 401);
  }

  // Check if user is active
  if (!user.isActive) {
    return errorResponse(res, 'User account is disabled', 403);
  }

  // Generate token
  const token = generateToken(user._id);

  successResponse(
    res,
    {
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
      },
      token,
    },
    'Login successful'
  );
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);

  if (!user) {
    return errorResponse(res, 'User not found', 404);
  }

  successResponse(res, {
    id: user._id,
    email: user.email,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    avatar: user.avatar,
    createdAt: user.createdAt,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { displayName, avatar } = req.body;

  const user = await User.findById(req.userId);
  if (!user) {
    return errorResponse(res, 'User not found', 404);
  }

  if (displayName) user.displayName = displayName;
  if (avatar) user.avatar = avatar;

  await user.save();

  successResponse(res, {
    id: user._id,
    email: user.email,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    avatar: user.avatar,
  });
});
