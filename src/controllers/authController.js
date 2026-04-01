const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { env } = require("../config/env");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const sendValidatedResponse = require("../utils/sendValidatedResponse");
const { authResponseSchemas } = require("../validations/responseSchemas");

const serializeUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
});

const generateToken = (userId) =>
  jwt.sign({ id: userId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const normalizedEmail = email.toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, "Email is already registered", "CONFLICT");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    role: role === "organizer" ? "organizer" : "attendee",
  });

  return sendValidatedResponse({
    res,
    statusCode: 201,
    code: "USER_REGISTERED",
    message: "User registered successfully",
    data: {
      user: serializeUser(user),
      token: generateToken(user._id),
    },
    schema: authResponseSchemas.register,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const normalizedEmail = email.toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw new ApiError(401, "Invalid email or password", "UNAUTHORIZED");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password", "UNAUTHORIZED");
  }

  return sendValidatedResponse({
    res,
    statusCode: 200,
    code: "LOGIN_SUCCESS",
    message: "Login successful",
    data: {
      user: serializeUser(user),
      token: generateToken(user._id),
    },
    schema: authResponseSchemas.login,
  });
});

module.exports = { register, login };
