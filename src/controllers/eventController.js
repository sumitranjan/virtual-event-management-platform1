const Event = require("../models/Event");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { sendEventRegistrationEmail } = require("../services/emailService");
const sendValidatedResponse = require("../utils/sendValidatedResponse");
const { eventResponseSchemas } = require("../validations/responseSchemas");

const serializeUserRef = (userRef) => {
  if (!userRef) {
    return null;
  }

  if (typeof userRef === "object" && userRef._id) {
    return {
      id: String(userRef._id),
      name: userRef.name,
      email: userRef.email,
      role: userRef.role,
    };
  }

  return String(userRef);
};

const serializeEvent = (event) => ({
  id: String(event._id),
  title: event.title,
  description: event.description,
  date: event.date,
  time: event.time,
  organizer: serializeUserRef(event.organizer),
  participants: (event.participants || []).map(serializeUserRef),
});

const getEvents = asyncHandler(async (req, res) => {
  const events = await Event.find()
    .populate("organizer", "name email role")
    .populate("participants", "name email role")
    .sort({ createdAt: -1 });

  return sendValidatedResponse({
    res,
    code: "EVENTS_FETCHED",
    message: "Events fetched successfully",
    data: { events: events.map(serializeEvent) },
    schema: eventResponseSchemas.list,
  });
});

const getMyRegistrations = asyncHandler(async (req, res) => {
  const events = await Event.find({ participants: req.user._id })
    .populate("organizer", "name email role")
    .populate("participants", "name email role")
    .sort({ createdAt: -1 });

  return sendValidatedResponse({
    res,
    code: "MY_REGISTRATIONS_FETCHED",
    message: "My registrations fetched successfully",
    data: { events: events.map(serializeEvent) },
    schema: eventResponseSchemas.list,
  });
});

const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id)
    .populate("organizer", "name email role")
    .populate("participants", "name email role");

  if (!event) {
    throw new ApiError(404, "Event not found", "NOT_FOUND");
  }

  return sendValidatedResponse({
    res,
    code: "EVENT_FETCHED",
    message: "Event fetched successfully",
    data: { event: serializeEvent(event) },
    schema: eventResponseSchemas.detail,
  });
});

const createEvent = asyncHandler(async (req, res) => {
  const { title, description, date, time } = req.body;

  const event = await Event.create({
    title,
    description,
    date,
    time,
    organizer: req.user._id,
    participants: [],
  });

  return sendValidatedResponse({
    res,
    statusCode: 201,
    code: "EVENT_CREATED",
    message: "Event created successfully",
    data: { event: serializeEvent(event) },
    schema: eventResponseSchemas.create,
  });
});

const updateEvent = asyncHandler(async (req, res) => {
  const { title, description, date, time } = req.body;

  const event = await Event.findById(req.params.id);
  if (!event) {
    throw new ApiError(404, "Event not found", "NOT_FOUND");
  }

  if (String(event.organizer) !== String(req.user._id)) {
    throw new ApiError(
      403,
      "Only the event organizer can update this event",
      "FORBIDDEN",
    );
  }

  if (title !== undefined) event.title = title;
  if (description !== undefined) event.description = description;
  if (date !== undefined) event.date = date;
  if (time !== undefined) event.time = time;

  const updatedEvent = await event.save();

  return sendValidatedResponse({
    res,
    code: "EVENT_UPDATED",
    message: "Event updated successfully",
    data: { event: serializeEvent(updatedEvent) },
    schema: eventResponseSchemas.update,
  });
});

const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    throw new ApiError(404, "Event not found", "NOT_FOUND");
  }

  if (String(event.organizer) !== String(req.user._id)) {
    throw new ApiError(
      403,
      "Only the event organizer can delete this event",
      "FORBIDDEN",
    );
  }

  await event.deleteOne();

  return sendValidatedResponse({
    res,
    code: "EVENT_DELETED",
    message: "Event deleted successfully",
    data: {},
    schema: eventResponseSchemas.delete,
  });
});

const registerForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    throw new ApiError(404, "Event not found", "NOT_FOUND");
  }

  if (
    event.participants.some(
      (participantId) => String(participantId) === String(req.user._id),
    )
  ) {
    throw new ApiError(
      409,
      "You are already registered for this event",
      "CONFLICT",
    );
  }

  event.participants.push(req.user._id);
  await event.save();

  await sendEventRegistrationEmail({
    to: req.user.email,
    attendeeName: req.user.name,
    eventTitle: event.title,
    eventDate: event.date,
    eventTime: event.time,
  });

  return sendValidatedResponse({
    res,
    code: "EVENT_REGISTRATION_SUCCESS",
    message: "Event registration successful",
    data: {},
    schema: eventResponseSchemas.register,
  });
});

const unregisterFromEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    throw new ApiError(404, "Event not found", "NOT_FOUND");
  }

  const initialParticipantCount = event.participants.length;
  event.participants = event.participants.filter(
    (participantId) => String(participantId) !== String(req.user._id),
  );

  if (event.participants.length === initialParticipantCount) {
    throw new ApiError(
      404,
      "You are not registered for this event",
      "NOT_FOUND",
    );
  }

  await event.save();

  return sendValidatedResponse({
    res,
    code: "EVENT_UNREGISTRATION_SUCCESS",
    message: "Event unregistration successful",
    data: {},
    schema: eventResponseSchemas.unregister,
  });
});

module.exports = {
  getEvents,
  getMyRegistrations,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  unregisterFromEvent,
};
