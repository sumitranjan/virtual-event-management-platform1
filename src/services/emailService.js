const nodemailer = require("nodemailer");
const { env } = require("../config/env");

const createTransporter = () => {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    return null;
  }

  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });
};

const sendEventRegistrationEmail = async ({
  to,
  attendeeName,
  eventTitle,
  eventDate,
  eventTime,
}) => {
  const transporter = createTransporter();

  if (!transporter) {
    console.log(`Email skipped for ${to}: SMTP configuration missing`);
    return;
  }

  await transporter.sendMail({
    from: env.fromEmail,
    to,
    subject: `Registration confirmed: ${eventTitle}`,
    text: `Hi ${attendeeName},\n\nYou have successfully registered for "${eventTitle}" scheduled on ${eventDate} at ${eventTime}.\n\nThanks,\nVirtual Event Platform`,
  });
};

module.exports = { sendEventRegistrationEmail };
