const { User } = require("../models");
const { AppError } = require("../exceptions");
const { statusCodes, messages } = require("../constants");
const logger = require("../config/logger");

class UserService {
  async getAllUsers(options = {}) {
    try {
      const { page = 1, limit = 10, search, role } = options;
      const offset = (page - 1) * limit;

      const whereConditions = {};

      if (search) {
        whereConditions[Op.or] = [
          { firstName: { [Op.like]: `%${search}%` } },
          { lastName: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } },
        ];
      }

      if (role) {
        whereConditions.role = role;
      }

      const { count, rows: users } = await User.findAndCountAll({
        where: whereConditions,
        limit: parseInt(limit),
        offset,
        order: [["createdAt", "DESC"]],
        attributes: { exclude: ["password"] },
      });

      return {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit),
        },
      };
    } catch (error) {
      logger.error("Get all users error:", error);
      throw error;
    }
  }

  async getUserById(id) {
    try {
      const user = await User.findByPk(id);
      if (!user) {
        throw new AppError(messages.USER.NOT_FOUND, statusCodes.NOT_FOUND);
      }
      return user;
    } catch (error) {
      logger.error(`Get user by ID error (${id}):`, error);
      throw error;
    }
  }

  async updateUser(id, updateData) {
    try {
      const user = await User.findByPk(id);
      if (!user) {
        throw new AppError(messages.USER.NOT_FOUND, statusCodes.NOT_FOUND);
      }

      // Check if email is being updated and if it already exists
      if (updateData.email && updateData.email !== user.email) {
        const existingUser = await User.findByEmail(updateData.email);
        if (existingUser) {
          throw new AppError(messages.USER.EMAIL_EXISTS, statusCodes.CONFLICT);
        }
      }

      await user.update(updateData);
      logger.info(`User updated: ${user.email}`);

      return user;
    } catch (error) {
      logger.error(`Update user error (${id}):`, error);
      throw error;
    }
  }

  async deleteUser(id) {
    try {
      const user = await User.findByPk(id);
      if (!user) {
        throw new AppError(messages.USER.NOT_FOUND, statusCodes.NOT_FOUND);
      }

      await user.destroy();
      logger.info(`User deleted: ${user.email}`);

      return { message: messages.USER.DELETED };
    } catch (error) {
      logger.error(`Delete user error (${id}):`, error);
      throw error;
    }
  }

  async toggleUserStatus(id) {
    try {
      const user = await User.findByPk(id);
      if (!user) {
        throw new AppError(messages.USER.NOT_FOUND, statusCodes.NOT_FOUND);
      }

      user.isActive = !user.isActive;
      await user.save();

      logger.info(
        `User status toggled: ${user.email} - Active: ${user.isActive}`
      );

      return user;
    } catch (error) {
      logger.error(`Toggle user status error (${id}):`, error);
      throw error;
    }
  }

  async updateProfile(id, profileData) {
    try {
      const user = await User.findByPk(id);
      if (!user) {
        throw new AppError(messages.USER.NOT_FOUND, statusCodes.NOT_FOUND);
      }

      const allowedFields = ["firstName", "lastName"];
      const updateData = {};

      allowedFields.forEach((field) => {
        if (profileData[field] !== undefined) {
          updateData[field] = profileData[field];
        }
      });

      await user.update(updateData);
      logger.info(`Profile updated: ${user.email}`);

      return user;
    } catch (error) {
      logger.error(`Update profile error (${id}):`, error);
      throw error;
    }
  }
}

module.exports = new UserService();
