import jwt from 'jsonwebtoken';
import { generateTokenId } from './Helper.js';

export const generateToken = (payload, expiresIn = '24h') => {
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

export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};