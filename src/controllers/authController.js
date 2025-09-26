const authService = require("../services/authService");
const { asyncHandler } = require("../middlewares/errorHandler");
const { sendSuccess } = require("../utils/response");
const { statusCodes, messages } = require("../constants");

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.validatedData);

  // Set JWT in HTTP-only cookie
  res.cookie("token", result.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  // Set refresh token in HTTP-only cookie
  res.cookie("refreshToken", result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });

  sendSuccess(
    res,
    {
      user: result.user,
      token: result.token,
    },
    messages.AUTH.REGISTER_SUCCESS,
    statusCodes.CREATED
  );
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validatedData;
  const result = await authService.login(email, password);

  // Set JWT in HTTP-only cookie
  res.cookie("token", result.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  // Set refresh token in HTTP-only cookie
  res.cookie("refreshToken", result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });

  sendSuccess(
    res,
    {
      user: result.user,
      token: result.token,
    },
    messages.AUTH.LOGIN_SUCCESS
  );
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie("token");
  res.clearCookie("refreshToken");

  sendSuccess(res, null, messages.AUTH.LOGOUT_SUCCESS);
});

const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.cookies;
  const result = await authService.refreshToken(refreshToken);

  // Set new tokens in cookies
  res.cookie("token", result.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.cookie("refreshToken", result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });

  sendSuccess(res, { token: result.token }, "Token refreshed successfully");
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.validatedData;
  const result = await authService.changePassword(
    req.user.id,
    currentPassword,
    newPassword
  );

  sendSuccess(res, result, "Password changed successfully");
});

const getProfile = asyncHandler(async (req, res) => {
  sendSuccess(res, req.user, "Profile retrieved successfully");
});

module.exports = {
  register,
  login,
  logout,
  refreshToken,
  changePassword,
  getProfile,
};
