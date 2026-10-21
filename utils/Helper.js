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

const maskEmail = (email) => {
    if (!email || typeof email !== "string") {
        return null;
    }

    const [username, domain] = email.split("@");

    if (!username || !domain) {
        return null;
    }

    if (username.length <= 2) {
        return `${username[0]}***@${domain}`;
    }

    return `${username.slice(0, 2)}${"*".repeat(
        Math.max(username.length - 2, 3)
    )}@${domain}`;
};


export const generateOTP = (length = 6) => {
    if (!Number.isInteger(length) || length < 1) {
        throw new Error("OTP length must be a positive integer");
    }

    const min = 10 ** (length - 1);
    const max = 10 ** length - 1;

    return crypto
        .randomInt(min, max + 1)
        .toString()
        .padStart(length, "0");
};

export const generateOtpMessage = (otp) => {
  if (!/^\d{6}$/.test(String(otp))) {
    throw new Error("OTP must be exactly 6 digits.");
  }

  return `Jai Shri Ram!

Sanatanlok Kalyan Foundation: Your OTP is ${otp}. 🙏

सेवा, संस्कार और धर्म के मार्ग पर चलकर, आइए समाज कल्याण में अपना योगदान दें।

धर्मो रक्षति रक्षितः

Do not share this OTP with anyone.`;
};

export {validateEmail, generateTokenId, generateOtp, generateTransactionId, generateUpiUrl, maskEmail};