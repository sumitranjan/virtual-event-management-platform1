const Joi = require("joi");

const authSchemas = {
  register: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().min(6).max(128).required(),
    role: Joi.string()
      .valid("organizer", "attendee")
      .optional()
      .default("attendee"),
  }).unknown(false),

  login: Joi.object({
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().required(),
  }).unknown(false),
};

const eventSchemas = {
  create: Joi.object({
    title: Joi.string().trim().min(3).max(200).required(),
    description: Joi.string().trim().min(10).max(2000).required(),
    date: Joi.string()
      .pattern(/^\d{4}-\d{2}-\d{2}$/)
      .required()
      .messages({
        "string.pattern.base": "Date must be in YYYY-MM-DD format",
      }),
    time: Joi.string()
      .pattern(/^\d{2}:\d{2}$/)
      .required()
      .messages({
        "string.pattern.base": "Time must be in HH:MM format",
      }),
  }).unknown(false),

  update: Joi.object({
    title: Joi.string().trim().min(3).max(200).optional(),
    description: Joi.string().trim().min(10).max(2000).optional(),
    date: Joi.string()
      .pattern(/^\d{4}-\d{2}-\d{2}$/)
      .optional()
      .messages({
        "string.pattern.base": "Date must be in YYYY-MM-DD format",
      }),
    time: Joi.string()
      .pattern(/^\d{2}:\d{2}$/)
      .optional()
      .messages({
        "string.pattern.base": "Time must be in HH:MM format",
      }),
  })
    .min(1)
    .unknown(false)
    .messages({
      "object.min": "At least one field is required to update an event",
    }),

  register: Joi.object({}).unknown(false),
};

module.exports = { authSchemas, eventSchemas };
