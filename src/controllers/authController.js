import { get, run } from '../utils/dbUtils.js';
import { hashPassword, verifyPassword } from '../utils/passwordUtils.js';
import { generateToken } from '../middleware/authentication.js';
import { ValidationError, AuthenticationError } from '../middleware/errorHandler.js';

export async function register(req, res, next) {
  try {
    const { email, password, firstName, lastName } = req.body;

    if (!email || !password || !firstName || !lastName) {
      throw new ValidationError('Email, password, first name, and last name are required');
    }

    const existingUser = await get('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser) {
      throw new ValidationError('Email is already registered');
    }

    const passwordHash = await hashPassword(password);
    const result = await run(
      `INSERT INTO users (email, password, firstName, lastName) VALUES (?, ?, ?, ?)`,
      [email, passwordHash, firstName, lastName]
    );

    const token = generateToken({ id: result.id, email, firstName, lastName });

    res.status(201).json({
      success: true,
      data: {
        id: result.id,
        email,
        firstName,
        lastName,
        token
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ValidationError('Email and password are required');
    }

    const user = await get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      throw new AuthenticationError('Invalid credentials');
    }

    const isPasswordValid = await verifyPassword(password, user.password);
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid credentials');
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role
    });

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    res.json({ success: true, message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
}
