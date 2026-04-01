const Joi = require("joi");

const roleSchema = Joi.string().valid("organizer", "attendee");
const idSchema = Joi.string().pattern(/^[a-fA-F0-9]{24}$/);

const userSchema = Joi.object({
  id: idSchema.required(),
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  role: roleSchema.required(),
});

const organizerSchema = Joi.alternatives().try(idSchema, userSchema);

const participantSchema = Joi.alternatives().try(idSchema, userSchema);

const eventSchema = Joi.object({
  id: idSchema.required(),
  title: Joi.string().required(),
  description: Joi.string().required(),
  date: Joi.string().required(),
  time: Joi.string().required(),
  organizer: organizerSchema.required(),
  participants: Joi.array().items(participantSchema).required(),
});

const envelope = (dataSchema) =>
  Joi.object({
    success: Joi.boolean().valid(true).required(),
    code: Joi.string().required(),
    message: Joi.string().required(),
    data: dataSchema.required(),
  });

const authResponseSchemas = {
  register: envelope(
    Joi.object({
      user: userSchema.required(),
      token: Joi.string().required(),
    }),
  ),
  login: envelope(
    Joi.object({
      user: userSchema.required(),
      token: Joi.string().required(),
    }),
  ),
};

const eventResponseSchemas = {
  list: envelope(
    Joi.object({
      events: Joi.array().items(eventSchema).required(),
    }),
  ),
  detail: envelope(
    Joi.object({
      event: eventSchema.required(),
    }),
  ),
  create: envelope(
    Joi.object({
      event: eventSchema.required(),
    }),
  ),
  update: envelope(
    Joi.object({
      event: eventSchema.required(),
    }),
  ),
  delete: envelope(Joi.object({})),
  register: envelope(Joi.object({})),
  unregister: envelope(Joi.object({})),
};

module.exports = { authResponseSchemas, eventResponseSchemas };
