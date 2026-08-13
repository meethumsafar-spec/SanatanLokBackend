import { verifyToken } from '../utils/jwt.js';
import User from '../models/User.js';
import TokenBlacklist from '../models/TokenBlacklist.js';
import sendRes from '../utils/sendRes.js';

const adminAuthMiddleware = async (req, res, next) => {
  try {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return sendRes(
        res,
        401,
        false,
        "Authorization token is required."
      );
    }

    const parts = authHeader.split(" ");

    if (
      parts.length !== 2 ||
      parts[0] !== "Bearer"
    ) {
      return sendRes(
        res,
        401,
        false,
        "Invalid authorization format."
      );
    }

    const token = parts[1];

    // Verify JWT
    const decoded = verifyToken(token);
    const { role, id } = decoded; 

    const user = await User.findById(id);
    if(!user){
        return sendRes(
        res,
        404,
        false,
        "Invalid user access."
      );
    }

    if(role !== "admin"){
        return sendRes(
        res,
        401,
        false,
        "Invalid access scop."
      );
    }

    // Check blacklist
    const blacklistedToken =
      await TokenBlacklist.findOne({
        jti: decoded.jti,
      });

    if (blacklistedToken) {
      return sendRes(
        res,
        401,
        false,
        "Token has been revoked. Please login again."
      );
    }

    // Attach user information
    req.user = decoded;

    next();

  } catch (error) {

    console.error(
      "Auth Middleware Error:",
      error
    );

    return sendRes(
      res,
      401,
      false,
      "Invalid or expired token."
    );
  } 
};

export default adminAuthMiddleware;