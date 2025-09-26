const { statusCodes } = require("../constants");

const sendSuccess = (
  res,
  data = null,
  message = "Success",
  statusCode = statusCodes.OK
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
};

const sendError = (
  res,
  message = "Error",
  statusCode = statusCodes.INTERNAL_SERVER_ERROR,
  errors = null
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
    timestamp: new Date().toISOString(),
  });
};

const sendPaginated = (res, data, pagination, message = "Success") => {
  return res.status(statusCodes.OK).json({
    success: true,
    message,
    data,
    pagination,
    timestamp: new Date().toISOString(),
  });
};

module.exports = {
  sendSuccess,
  sendError,
  sendPaginated,
};
