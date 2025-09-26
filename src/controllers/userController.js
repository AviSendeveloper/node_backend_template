const userService = require("../services/userService");
const { asyncHandler } = require("../middlewares/errorHandler");
const { sendSuccess, sendPaginated } = require("../utils/response");
const { statusCodes, messages } = require("../constants");

const getAllUsers = asyncHandler(async (req, res) => {
  const options = {
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
    role: req.query.role,
  };

  const result = await userService.getAllUsers(options);

  sendPaginated(
    res,
    result.users,
    result.pagination,
    "Users retrieved successfully"
  );
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  sendSuccess(res, user, "User retrieved successfully");
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.validatedData);
  sendSuccess(res, user, messages.USER.UPDATED);
});

const deleteUser = asyncHandler(async (req, res) => {
  const result = await userService.deleteUser(req.params.id);
  sendSuccess(res, result, messages.USER.DELETED);
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await userService.toggleUserStatus(req.params.id);
  sendSuccess(res, user, "User status updated successfully");
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user.id, req.validatedData);
  sendSuccess(res, user, messages.USER.PROFILE_UPDATED);
});

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleUserStatus,
  updateProfile,
};
