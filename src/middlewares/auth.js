const { verifyToken } = require("../utils/jwt");
const { User } = require("../models");
const { AppError } = require("../exceptions");
const { statusCodes, messages } = require("../constants");

const authenticate = async (req, res, next) => {
  try {
    let token;

    // Check for token in various places
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return next(
        new AppError(messages.AUTH.UNAUTHORIZED, statusCodes.UNAUTHORIZED)
      );
    }

    // Verify token
    const decoded = verifyToken(token);

    // Check if user still exists
    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) {
      return next(
        new AppError(messages.AUTH.UNAUTHORIZED, statusCodes.UNAUTHORIZED)
      );
    }

    // Update last login
    user.lastLoginAt = new Date();
    await user.save({ fields: ["lastLoginAt"] });

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return next(
        new AppError(messages.AUTH.TOKEN_INVALID, statusCodes.UNAUTHORIZED)
      );
    } else if (error.name === "TokenExpiredError") {
      return next(
        new AppError(messages.AUTH.TOKEN_EXPIRED, statusCodes.UNAUTHORIZED)
      );
    }
    next(error);
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(
        new AppError(messages.AUTH.UNAUTHORIZED, statusCodes.UNAUTHORIZED)
      );
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(messages.AUTH.ACCESS_DENIED, statusCodes.FORBIDDEN)
      );
    }

    next();
  };
};

const optional = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (token) {
      const decoded = verifyToken(token);
      const user = await User.findByPk(decoded.id);
      if (user && user.isActive) {
        req.user = user;
      }
    }

    next();
  } catch (error) {
    // Silently continue without user for optional auth
    next();
  }
};

module.exports = {
  authenticate,
  authorize,
  optional,
};
