const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { generateAccessToken, generateShortLivedToken } = require('../utils/generateToken');
const { sendWelcomeEmail, sendPasswordResetEmail } = require('../services/emailService');
const logActivity = require('../helpers/logActivity');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const sendTokenResponse = (res, user, message) => {
  const token = generateAccessToken({ id: user._id, role: user.role });
  return successResponse(res, 200, message, {
    token,
    user: user.toSafeObject ? user.toSafeObject() : user,
  });
};

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'freelancer' } = req.body;

  if (!name || !email || !password) {
    return errorResponse(res, 400, 'Name, email, and password are required');
  }

  const exists = await User.findOne({ email });
  if (exists) return errorResponse(res, 400, 'Email already registered');

  const user = await User.create({
    name,
    email,
    password,
    role: ['freelancer', 'client'].includes(role) ? role : 'freelancer',
  });

  try {
    await sendWelcomeEmail(user);
  } catch (_) {}

  await logActivity(user._id, 'created', 'user', user._id, 'Registered new account');

  return sendTokenResponse(res, user, 'Registration successful');
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return errorResponse(res, 400, 'Email and password are required');
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return errorResponse(res, 401, 'Invalid email or password');
  }

  if (!user.isActive) {
    return errorResponse(res, 403, 'Account deactivated');
  }

  return sendTokenResponse(res, user, 'Login successful');
});

exports.googleLogin = asyncHandler(async (req, res) => {
  const { token } = req.body;
  if (!token) return errorResponse(res, 400, 'Google token required');

  const ticket = await googleClient.verifyIdToken({
    idToken: token,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  const { sub: googleId, email, name, picture } = payload;

  let user = await User.findOne({ $or: [{ googleId }, { email }] });

  if (user) {
    if (!user.googleId) {
      user.googleId = googleId;
      user.isEmailVerified = true;
      if (picture && !user.avatar) user.avatar = picture;
      await user.save();
    }
  } else {
    user = await User.create({
      name,
      email,
      googleId,
      avatar: picture,
      isEmailVerified: true,
      role: 'freelancer',
    });
    try {
      await sendWelcomeEmail(user);
    } catch (_) {}
  }

  return sendTokenResponse(res, user, 'Google login successful');
});

exports.getMe = asyncHandler(async (req, res) => {
  return successResponse(res, 200, 'Profile fetched', { user: req.user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'company', 'bio', 'avatar', 'freelancerProfile'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });
  await req.user.save();
  return successResponse(res, 200, 'Profile updated', { user: req.user });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    return errorResponse(res, 400, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();
  return successResponse(res, 200, 'Password changed');
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return successResponse(res, 200, 'If that email exists, a reset link was sent');
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = Date.now() + 3600000;
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  try {
    await sendPasswordResetEmail(user, resetUrl);
  } catch (_) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    return errorResponse(res, 500, 'Failed to send reset email');
  }

  return successResponse(res, 200, 'If that email exists, a reset link was sent');
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) return errorResponse(res, 400, 'Invalid or expired reset token');

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  return sendTokenResponse(res, user, 'Password reset successful');
});

exports.logout = asyncHandler(async (req, res) => {
  res.clearCookie('token');
  return successResponse(res, 200, 'Logged out');
});
