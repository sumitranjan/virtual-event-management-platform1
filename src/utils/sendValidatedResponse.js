const ApiError = require("./ApiError");

const sendValidatedResponse = ({
  res,
  statusCode = 200,
  code,
  message,
  data,
  schema,
}) => {
  const payload = {
    success: true,
    code,
    message,
    data,
  };

  if (schema) {
    const { error } = schema.validate(payload, { abortEarly: false });
    if (error) {
      throw new ApiError(
        500,
        "Response validation failed",
        "RESPONSE_VALIDATION_ERROR",
        error.details.map((d) => ({
          path: d.path.join("."),
          message: d.message,
        })),
      );
    }
  }

  return res.status(statusCode).json(payload);
};

module.exports = sendValidatedResponse;
