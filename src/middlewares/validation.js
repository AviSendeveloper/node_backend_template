const { validateSchema } = require("../utils/validation");
const { asyncHandler } = require("./errorHandler");

const validate = (schema) => {
  return asyncHandler(async (req, res, next) => {
    const validatedData = validateSchema(schema, req.body);
    req.validatedData = validatedData;
    next();
  });
};

const validateQuery = (schema) => {
  return asyncHandler(async (req, res, next) => {
    const validatedData = validateSchema(schema, req.query);
    req.validatedQuery = validatedData;
    next();
  });
};

const validateParams = (schema) => {
  return asyncHandler(async (req, res, next) => {
    const validatedData = validateSchema(schema, req.params);
    req.validatedParams = validatedData;
    next();
  });
};

module.exports = {
  validate,
  validateQuery,
  validateParams,
};
