import User from '../models/User.js';
import UserProfile from '../models/UserProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken } from '../utils/generateToken.js';
import { logger } from '../utils/logger.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.valid.body;
  if (await User.findOne({ email })) throw new ApiError(409, 'Email is already registered');
  // role is set here on purpose: public sign-up can only create normal users.
  const user = await User.create({ name, email, password, role: 'user' });
  await UserProfile.create({ user_id: user._id });
  res.status(201).json({ success: true, token: generateToken(user), user });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.valid.body;
  const user = await User.findOne({ email }).select('+password +token_version');
  // Same message for unknown email and wrong password.
  if (!user || !(await user.comparePassword(password))) {
    logger.warn('Authentication failed: invalid email or password');
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.is_active) throw new ApiError(403, 'Account is deactivated');
  res.json({ success: true, token: generateToken(user), user });
});

// Increasing token_version makes every previously issued token invalid (all devices).
export const logout = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $inc: { token_version: 1 } });
  res.json({ success: true, message: 'Logged out. Previously issued tokens are now invalid.' });
});

export const me = asyncHandler(async (req, res) => {
  const profile = await UserProfile.findOne({ user_id: req.user._id }).select('-profile_image_id');
  res.json({ success: true, user: req.user, profile });
});
