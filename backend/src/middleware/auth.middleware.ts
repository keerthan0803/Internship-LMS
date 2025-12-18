import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWTPayload } from '../types';
import { formatError } from '../utils/helpers';

// Extend Express Request type to include user property
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

/**
 * Middleware to authenticate JWT token
 * Extracts token from Authorization header and validates it
 */
export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    // Get token from Authorization header (format: "Bearer <token>")
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Extract token after "Bearer "

    if (!token) {
      res.status(401).json(formatError('No token provided', 401));
      return;
    }

    // Verify token
    const jwtSecret = process.env.JWT_SECRET || 'default-secret';
    const decoded = jwt.verify(token, jwtSecret) as JWTPayload;

    // Attach user data to request object for use in subsequent middleware/routes
    req.user = decoded;

    // Continue to next middleware
    next();
  } catch (error: any) {
    res.status(401).json(formatError('Invalid or expired token', 401));
  }
};
