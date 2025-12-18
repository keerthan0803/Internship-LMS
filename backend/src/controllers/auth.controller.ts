import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database';
import { isValidEmail, isValidPassword, formatError, formatSuccess } from '../utils/helpers';
import { JWTPayload } from '../types';

/**
 * Register a new student
 * POST /api/auth/register
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, full_name } = req.body;

    // Validation: Check required fields
    if (!email || !password || !full_name) {
      res.status(400).json(formatError('Email, password, and full name are required', 400));
      return;
    }

    // Validation: Check email format
    if (!isValidEmail(email)) {
      res.status(400).json(formatError('Invalid email format', 400));
      return;
    }

    // Validation: Check password strength
    if (!isValidPassword(password)) {
      res.status(400).json(formatError(
        'Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number',
        400
      ));
      return;
    }

    // Check if email already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      res.status(400).json(formatError('Email already registered', 400));
      return;
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Insert new student user (role is always 'student' for registration)
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, role, full_name, is_approved)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, role, full_name, is_approved, created_at`,
      [email, password_hash, 'student', full_name, false]
    );

    const newUser = result.rows[0];

    // Generate JWT token
    const tokenPayload: JWTPayload = {
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
      fullName: newUser.full_name,
    };

    const jwtSecret = process.env.JWT_SECRET || 'default-secret';
    const token = jwt.sign(tokenPayload, jwtSecret, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    } as jwt.SignOptions);

    // Return success response
    res.status(201).json(formatSuccess(
      {
        user: {
          id: newUser.id,
          email: newUser.email,
          role: newUser.role,
          full_name: newUser.full_name,
          is_approved: newUser.is_approved
        },
        token
      },
      'Student registered successfully'
    ));
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json(formatError('Registration failed', 500));
  }
};

/**
 * Login for all user roles (student, mentor, admin)
 * POST /api/auth/login
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Validation: Check required fields
    if (!email || !password) {
      res.status(400).json(formatError('Email and password are required', 400));
      return;
    }

    // Find user by email
    const result = await pool.query(
      'SELECT id, email, password_hash, role, full_name, is_approved FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      res.status(401).json(formatError('Invalid email or password', 401));
      return;
    }

    const user = result.rows[0];

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      res.status(401).json(formatError('Invalid email or password', 401));
      return;
    }

    // Check if mentor is approved (mentors must be approved by admin)
    if (user.role === 'mentor' && !user.is_approved) {
      res.status(403).json(formatError('Your mentor account is pending approval', 403));
      return;
    }

    // Generate JWT token
    const tokenPayload: JWTPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.full_name,
    };

    const jwtSecret = process.env.JWT_SECRET || 'default-secret';
    const token = jwt.sign(tokenPayload, jwtSecret, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    } as jwt.SignOptions);

    // Return success response (exclude password_hash)
    res.status(200).json(formatSuccess(
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          full_name: user.full_name,
          is_approved: user.is_approved
        },
        token
      },
      'Login successful'
    ));
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json(formatError('Login failed', 500));
  }
};
