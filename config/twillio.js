
import twilio from "twilio";

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

export const sendSms = async ({ to, message }) => {
  if (!to || typeof to !== "string" || !message || typeof message !== "string") {
    throw new Error("Recipient phone number and message are required.");
  }

  const response = await client.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE_NUMBER,
    to,
  });

  return {
    sid: response.sid,
    status: response.status,
    to: response.to,
  };
};
