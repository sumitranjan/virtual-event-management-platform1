const express = require("express");
const { register, login } = require("../controllers/authController");
const validate = require("../middlewares/validationMiddleware");
const { authSchemas } = require("../validations/schemas");

const router = express.Router();

router.post("/register", validate(authSchemas.register), register);
router.post("/login", validate(authSchemas.login), login);

module.exports = router;
