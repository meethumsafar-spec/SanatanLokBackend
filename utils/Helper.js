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

export {validateEmail, generateTokenId, generateOtp, generateTransactionId, generateUpiUrl, maskEmail};