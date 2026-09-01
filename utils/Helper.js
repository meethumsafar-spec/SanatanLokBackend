import crypto from 'crypto';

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

const generateTransactionId = () => {
    return `TNX-${Math.floor(100000 + Math.random() * 900000)}`;
};

const generateUpiUrl = (UPI_ID, amount, transactionId) => {
    return (
        `upi://pay?` +
        `pa=${encodeURIComponent(UPI_ID)}` +
        `&pn=${encodeURIComponent("SanatanLok Kalyan Foundation")}` +
        `&am=${amount}` +
        `&cu=INR` +
        `&tn=${encodeURIComponent(transactionId)}` +
        `&tr=${encodeURIComponent(transactionId)}`
    );
};

export {validateEmail, generateTokenId, generateOtp, generateTransactionId, generateUpiUrl};