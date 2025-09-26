const { User } = require("../models");
const { AppError } = require("../exceptions");
const { statusCodes, messages } = require("../constants");
const {
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../utils/jwt");
const logger = require("../config/logger");

class AuthService {
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @param {string} userData.firstName - User's first name
   * @param {string} userData.lastName - User's last name
   * @param {string} userData.email - User's email address
   * @param {string} userData.password - User's password
   * @returns {Object} - User object with tokens
   */
  async register(userData) {
    try {
      const { firstName, lastName, email, password } = userData;

      // Check if user already exists
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        throw new AppError(messages.USER.EMAIL_EXISTS, statusCodes.CONFLICT);
      }

      // Create new user (password will be hashed automatically by the model hook)
      const user = await User.create({
        firstName,
        lastName,
        email,
        password,
      });

      // Generate JWT access token
      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      // Generate refresh token
      const refreshToken = generateRefreshToken({
        id: user.id,
      });

      logger.info(`New user registered successfully: ${user.email}`);

      return {
        user: user.toJSON(), // This will exclude password due to model's toJSON method
        token,
        refreshToken,
      };
    } catch (error) {
      logger.error("User registration failed:", {
        email: userData.email,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Login user with email and password
   * @param {string} email - User's email address
   * @param {string} password - User's password
   * @returns {Object} - User object with tokens
   */
  async login(email, password) {
    try {
      // Find user by email with password included
      const user = await User.scope("withPassword").findByEmail(email);

      // Check if user exists and is active
      if (!user || !user.isActive) {
        throw new AppError(
          messages.AUTH.INVALID_CREDENTIALS,
          statusCodes.UNAUTHORIZED
        );
      }

      // Validate password using the model's instance method
      const isPasswordValid = await user.validatePassword(password);
      if (!isPasswordValid) {
        throw new AppError(
          messages.AUTH.INVALID_CREDENTIALS,
          statusCodes.UNAUTHORIZED
        );
      }

      // Update last login timestamp
      user.lastLoginAt = new Date();
      await user.save({ fields: ["lastLoginAt"] });

      // Generate JWT access token
      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      // Generate refresh token
      const refreshToken = generateRefreshToken({
        id: user.id,
      });

      logger.info(`User logged in successfully: ${user.email}`);

      return {
        user: user.toJSON(), // This will exclude password
        token,
        refreshToken,
      };
    } catch (error) {
      logger.error("User login failed:", {
        email,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Refresh JWT access token using refresh token
   * @param {string} refreshToken - Valid refresh token
   * @returns {Object} - New tokens
   */
  async refreshToken(refreshToken) {
    try {
      if (!refreshToken) {
        throw new AppError(
          "Refresh token is required",
          statusCodes.BAD_REQUEST
        );
      }

      // Verify refresh token
      const decoded = verifyRefreshToken(refreshToken);

      // Find user by ID from decoded token
      const user = await User.findByPk(decoded.id);

      // Check if user exists and is still active
      if (!user || !user.isActive) {
        throw new AppError(
          messages.AUTH.UNAUTHORIZED,
          statusCodes.UNAUTHORIZED
        );
      }

      // Generate new access token
      const newToken = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      // Generate new refresh token
      const newRefreshToken = generateRefreshToken({
        id: user.id,
      });

      logger.info(`Tokens refreshed successfully for user: ${user.email}`);

      return {
        user: user.toJSON(),
        token: newToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      logger.error("Token refresh failed:", error.message);

      // Handle JWT specific errors
      if (error.name === "JsonWebTokenError") {
        throw new AppError(
          messages.AUTH.TOKEN_INVALID,
          statusCodes.UNAUTHORIZED
        );
      } else if (error.name === "TokenExpiredError") {
        throw new AppError(
          messages.AUTH.TOKEN_EXPIRED,
          statusCodes.UNAUTHORIZED
        );
      }

      throw error;
    }
  }

  /**
   * Change user password
   * @param {number} userId - User ID
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Object} - Success message
   */
  async changePassword(userId, currentPassword, newPassword) {
    try {
      // Find user with password included
      const user = await User.scope("withPassword").findByPk(userId);

      if (!user) {
        throw new AppError(messages.USER.NOT_FOUND, statusCodes.NOT_FOUND);
      }

      // Check if user is active
      if (!user.isActive) {
        throw new AppError(
          messages.AUTH.UNAUTHORIZED,
          statusCodes.UNAUTHORIZED
        );
      }

      // Validate current password
      const isCurrentPasswordValid = await user.validatePassword(
        currentPassword
      );
      if (!isCurrentPasswordValid) {
        throw new AppError(
          "Current password is incorrect",
          statusCodes.BAD_REQUEST
        );
      }

      // Check if new password is different from current password
      const isSamePassword = await user.validatePassword(newPassword);
      if (isSamePassword) {
        throw new AppError(
          "New password must be different from current password",
          statusCodes.BAD_REQUEST
        );
      }

      // Update password (will be hashed automatically by model hook)
      user.password = newPassword;
      await user.save();

      logger.info(`Password changed successfully for user: ${user.email}`);

      return {
        message: "Password changed successfully",
      };
    } catch (error) {
      logger.error("Password change failed:", {
        userId,
        error: error.message,
      });
      throw error;
    }
  }
}

// Export singleton instance
module.exports = new AuthService();
