const jwt = require("jsonwebtoken");
const {generateTokenId} = require("./Helper");

const generateToken = (payload, expiresIn = "24h") => {
  return jwt.sign(
    {
      ...payload,
      jti: generateTokenId(),
    },
    process.env.JWT_SECRET,
    {
      expiresIn,
    }
  );
};

const verifyToken = (token) => {
  return jwt.verify(
    token,
    process.env.JWT_SECRET
  );
};

module.exports = {
  generateToken,
  verifyToken,
};