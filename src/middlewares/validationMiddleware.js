const ApiError = require("../utils/ApiError");

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return next(
        new ApiError(
          400,
          "Request validation failed",
          "VALIDATION_ERROR",
          error.details.map((e) => ({
            path: e.path.join("."),
            message: e.message,
          })),
        ),
      );
    }

    req.body = value;
    next();
  };
};

module.exports = validate;
