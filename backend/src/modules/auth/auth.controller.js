const ApiResponse = require('../../common/utils/ApiResponse');
const authService = require('./auth.service');

const register = async (req, res) => {
  const result = await authService.register(req.validated.body);
  res.status(201).json(new ApiResponse(201, result, 'User registered successfully'));
};

const login = async (req, res) => {
  const result = await authService.login(req.validated.body);
  res.status(200).json(new ApiResponse(200, result, 'Logged in successfully'));
};

const refresh = async (req, res) => {
  const result = await authService.refresh(req.validated.body.refreshToken);
  res.status(200).json(new ApiResponse(200, result, 'Token refreshed successfully'));
};

const logout = async (req, res) => {
  await authService.logout(req.user._id);
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
};

const me = async (req, res) => {
  const result = await authService.getMe(req.user._id);
  res.status(200).json(new ApiResponse(200, result, 'Current user fetched successfully'));
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
};
