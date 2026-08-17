import jwt from "jsonwebtoken";
import sendRes from "../utils/sendRes.js";

const PasswordResetAuth = async (req, res, next) => {
  try {
    let token = req.headers.authorization;

    if (!token) {
      return sendRes(
        res,
        401,
        false,
        "Password reset token is required."
      );
    }

    // Bearer TOKEN
    if (token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Make sure this JWT is only a password-reset token
    if (decoded.purpose !== "password-reset") {
      return sendRes(
        res,
        401,
        false,
        "Invalid password reset token."
      );
    }

    req.user = decoded;

    next();

  } catch (error) {

    if (error.name === "TokenExpiredError") {
      return sendRes(
        res,
        401,
        false,
        "Password reset link has expired."
      );
    }

    return sendRes(
      res,
      401,
      false,
      "Invalid password reset token."
    );
  }
};

export default PasswordResetAuth;