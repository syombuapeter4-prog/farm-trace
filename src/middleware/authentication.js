import jwt from 'jsonwebtoken';
import { AuthenticationError } from './errorHandler.js';
import logger from '../config/logger.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key_here';

export function verifyToken(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new AuthenticationError('No token provided');
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    logger.error('Token verification failed:', error.message);
    next(new AuthenticationError('Invalid token'));
  }
}

export function generateToken(payload) {
  const expiresIn = process.env.JWT_EXPIRE || '7d';
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

export function decodeToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    logger.error('Token decode failed:', error.message);
    return null;
  }
}
