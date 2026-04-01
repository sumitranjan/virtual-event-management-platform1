const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");

const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new ApiError(400, "Invalid resource id", "VALIDATION_ERROR"));
  }

  return next();
};

module.exports = validateObjectId;
