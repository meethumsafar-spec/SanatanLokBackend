const crypto = require("crypto");
const validateEmail = (email = null) => {
  if (!email) {
    return false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailRegex.test(email.trim());
};


const generateTokenId = () => {
  return crypto.randomBytes(32).toString("hex");
};

const generateOtp = (expiresInMinutes = 10) => {
  const otp = crypto
    .randomInt(100000, 1000000)
    .toString();

  const expiresAt = new Date(
    Date.now() + expiresInMinutes * 60 * 1000
  );

  return {
    otp,
    expiresAt,
  };
};

module.exports = {validateEmail, generateTokenId, generateOtp};