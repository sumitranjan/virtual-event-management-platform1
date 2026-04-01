const ApiError = require("../utils/ApiError");

const defaultErrorCodeByStatus = {
  400: "VALIDATION_ERROR",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  500: "INTERNAL_ERROR",
};

const notFoundHandler = (req, res, next) => {
  next(
    new ApiError(404, `Route not found: ${req.originalUrl}`, "ROUTE_NOT_FOUND"),
  );
};

const globalErrorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";
  const code =
    err.code || defaultErrorCodeByStatus[statusCode] || "INTERNAL_ERROR";

  res.status(statusCode).json({
    success: false,
    code,
    message,
    details: err.details || undefined,
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};

module.exports = { notFoundHandler, globalErrorHandler };
