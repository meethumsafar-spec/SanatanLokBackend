
import sendRes from "../utils/sendRes.js";
import { sendSms } from "../config/twillio.js";
import TempForm from "../models/TempForm.js";
import { generateOTP, generateOtpMessage } from "../utils/Helper.js";

export const handleSendSms = async (req, res) => {
  try {
    const { to } = req.body;

    if (typeof to !== "string" || !/^\+[1-9]\d{7,14}$/.test(to)) {
      return sendRes(res, 400, false, "Enter a valid phone number with country code.");
    }

    const otp = generateOTP(6);
    const temp = await TempForm.create({
      phone: to,
      otp,
      attempts: 0,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    try {
      const message = generateOtpMessage(otp);
      const result = await sendSms({ to, message: message.trim() });

      return sendRes(res, 200, true, "SMS sent successfully.", {
        tempToken: temp._id,
        status: result.status,
      });
    } catch (error) {
      await TempForm.findByIdAndDelete(temp._id);
      throw error;
    }
  } catch (error) {
    console.error("Send OTP error:", error.message);
    return sendRes(res, 500, false, "Failed to send OTP. Please try again.");
  }
};

export const handleValidateOtp = async (req, res) => {
  try {
    const { tempToken, otp } = req.body;

    if (
      typeof tempToken !== "string" ||
      !/^[a-f\d]{24}$/i.test(tempToken) ||
      typeof otp !== "string" ||
      !/^\d{6}$/.test(otp)
    ) {
      return sendRes(res, 400, false, "A valid token and 6-digit OTP are required.");
    }

    const temp = await TempForm.findById(tempToken);

    if (!temp) {
      return sendRes(res, 400, false, "Invalid or expired OTP session.");
    }

    if (!temp.expiresAt || temp.expiresAt.getTime() <= Date.now()) {
      await TempForm.findByIdAndDelete(temp._id);
      return sendRes(res, 400, false, "OTP has expired. Please request a new one.");
    }

    if (temp.attempts >= 3) {
      await TempForm.findByIdAndDelete(temp._id);
      return sendRes(res, 429, false, "Maximum OTP attempts exceeded. Please request a new OTP.");
    }

    if (String(temp.otp) !== otp) {
      temp.attempts += 1;

      if (temp.attempts >= 3) {
        await TempForm.findByIdAndDelete(temp._id);
        return sendRes(res, 429, false, "Maximum OTP attempts exceeded. Please request a new OTP.");
      }

      await temp.save();

      return sendRes(res, 400, false, `Invalid OTP. ${3 - temp.attempts} attempts remaining.`);
    }

    await TempForm.findByIdAndDelete(temp._id);

    return sendRes(res, 200, true, "OTP verified successfully.");
  } catch (error) {
    console.error("Validate OTP error:", error.message);
    return sendRes(res, 500, false, "Failed to validate OTP. Please try again.");
  }
};
