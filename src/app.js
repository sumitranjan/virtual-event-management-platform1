const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const {
  notFoundHandler,
  globalErrorHandler,
} = require("./middlewares/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ message: "API is running" });
});

app.use("/", authRoutes);
app.use("/events", eventRoutes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;
