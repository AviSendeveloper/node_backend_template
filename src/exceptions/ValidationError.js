const AppError = require("./AppError");
const { statusCodes } = require("../constants");

class ValidationError extends AppError {
  constructor(errors) {
    const message = Array.isArray(errors)
      ? errors.map((err) => err.message || err).join(", ")
      : errors;

    super(message, statusCodes.UNPROCESSABLE_ENTITY);
    this.name = "ValidationError";
    this.errors = errors;
  }
}

module.exports = ValidationError;
