const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../../config/env');
const ApiError = require('../../common/utils/ApiError');
const User = require('../../models/User.model');
const Organization = require('../../models/Organization.model');

const signAccessToken = (user) => jwt.sign(
  {
    sub: user._id.toString(),
    email: user.email,
    role: user.role,
  },
  config.jwt.accessSecret,
  { expiresIn: config.jwt.accessExpiresIn }
);

const signRefreshToken = (user) => jwt.sign(
  {
    sub: user._id.toString(),
    tokenType: 'refresh',
    jti: crypto.randomUUID(),
  },
  config.jwt.refreshSecret,
  { expiresIn: config.jwt.refreshExpiresIn }
);

const issueTokens = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  await user.setRefreshToken(refreshToken);
  await user.save();

  return { accessToken, refreshToken };
};

const register = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'Email is already registered');
  }

  const user = await User.create({ name, email, password });
  const tokens = await issueTokens(user);

  return {
    user: user.toSafeObject(),
    ...tokens,
  };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +refreshTokenHash');
  if (!user || !(await user.isPasswordCorrect(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'User account is inactive');
  }

  const tokens = await issueTokens(user);

  return {
    user: user.toSafeObject(),
    ...tokens,
  };
};

const refresh = async (refreshToken) => {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  if (decoded.tokenType !== 'refresh') {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const user = await User.findById(decoded.sub).select('+refreshTokenHash');
  if (!user || !user.isActive || !(await user.isRefreshTokenCorrect(refreshToken))) {
    throw new ApiError(401, 'Refresh token has been revoked');
  }

  const tokens = await issueTokens(user);

  return {
    user: user.toSafeObject(),
    ...tokens,
  };
};

const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } });
};

const getMe = async (userId) => {
  const user = await User.findById(userId);
  const organizations = await Organization.find({
    $or: [
      { owner: userId },
      { members: userId },
    ],
  }).select('name slug owner plan createdAt updatedAt');

  return {
    user: user.toSafeObject(),
    organizations,
  };
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
  signAccessToken,
  signRefreshToken,
};
