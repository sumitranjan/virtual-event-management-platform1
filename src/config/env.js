const dotenv = require("dotenv");

dotenv.config();

const env = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/virtual-events",
  jwtSecret: process.env.JWT_SECRET || "super-secret-jwt-key",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  smtpHost: process.env.SMTP_HOST || "",
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: process.env.SMTP_SECURE === "true",
  smtpUser: process.env.SMTP_USER || "",
  smtpPass: process.env.SMTP_PASS || "",
  fromEmail: process.env.FROM_EMAIL || "no-reply@virtualevents.local",
};

module.exports = { env };
