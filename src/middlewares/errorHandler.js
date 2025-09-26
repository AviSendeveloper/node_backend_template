const logger = require("../config/logger");
const { statusCodes, messages } = require("../constants");
const { AppError } = require("../exceptions");
const { sendError } = require("../utils/response");

const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new AppError(message, statusCodes.BAD_REQUEST);
};

const handleDuplicateFieldsDB = (err) => {
  const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];
  const message = `Duplicate field value: ${value}. Please use another value!`;
  return new AppError(message, statusCodes.BAD_REQUEST);
};

const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  const message = `Invalid input data. ${errors.join(". ")}`;
  return new AppError(message, statusCodes.BAD_REQUEST);
};

const sendErrorDev = (err, res) => {
  return sendError(res, err.message, err.statusCode, {
    error: err,
    stack: err.stack,
  });
};

const sendErrorProd = (err, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    return sendError(res, err.message, err.statusCode);
  }

  // Programming or other unknown error: don't leak error details
  logger.error("ERROR 💥", err);
  return sendError(
    res,
    messages.GENERAL.INTERNAL_ERROR,
    statusCodes.INTERNAL_SERVER_ERROR
  );
};

const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || statusCodes.INTERNAL_SERVER_ERROR;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    sendErrorDev(err, res);
  } else {
    let error = { ...err };
    error.message = err.message;

    if (error.name === "CastError") error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);
    if (error.name === "ValidationError")
      error = handleValidationErrorDB(error);

    sendErrorProd(error, res);
  }
};

const notFoundHandler = (req, res, next) => {
  const err = new AppError(
    `Can't find ${req.originalUrl} on this server!`,
    statusCodes.NOT_FOUND
  );
  next(err);
};

const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler,
};
