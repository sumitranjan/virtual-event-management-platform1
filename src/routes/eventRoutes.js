const express = require("express");
const {
  getEvents,
  getMyRegistrations,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  unregisterFromEvent,
} = require("../controllers/eventController");
const { protect, authorizeRoles } = require("../middlewares/authMiddleware");
const validateObjectId = require("../middlewares/validateObjectId");
const validate = require("../middlewares/validationMiddleware");
const { eventSchemas } = require("../validations/schemas");

const router = express.Router();

router.get("/", protect, getEvents);
router.get("/me/registrations", protect, getMyRegistrations);
router.get("/:id", protect, validateObjectId, getEventById);
router.post(
  "/",
  protect,
  authorizeRoles("organizer"),
  validate(eventSchemas.create),
  createEvent,
);
router.put(
  "/:id",
  protect,
  validateObjectId,
  authorizeRoles("organizer"),
  validate(eventSchemas.update),
  updateEvent,
);
router.delete(
  "/:id",
  protect,
  validateObjectId,
  authorizeRoles("organizer"),
  deleteEvent,
);
router.post(
  "/:id/register",
  protect,
  validateObjectId,
  authorizeRoles("attendee", "organizer"),
  validate(eventSchemas.register),
  registerForEvent,
);
router.delete(
  "/:id/register",
  protect,
  validateObjectId,
  authorizeRoles("attendee", "organizer"),
  unregisterFromEvent,
);

module.exports = router;
