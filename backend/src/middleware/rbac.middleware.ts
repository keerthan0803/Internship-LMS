import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../types';
import { formatError } from '../utils/helpers';

/**
 * Middleware to restrict access to students only
 */
export const studentOnly = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Check if user is authenticated
  if (!req.user) {
    res.status(401).json(formatError('Authentication required', 401));
    return;
  }

  // Check if user has student role
  if (req.user.role !== 'student') {
    res.status(403).json(formatError('Access denied. Students only.', 403));
    return;
  }

  // User is a student, allow access
  next();
};

/**
 * Middleware to restrict access to mentors only
 */
export const mentorOnly = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Check if user is authenticated
  if (!req.user) {
    res.status(401).json(formatError('Authentication required', 401));
    return;
  }

  // Check if user has mentor role
  if (req.user.role !== 'mentor') {
    res.status(403).json(formatError('Access denied. Mentors only.', 403));
    return;
  }

  // User is a mentor, allow access
  next();
};

/**
 * Middleware to restrict access to admins only
 */
export const adminOnly = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Check if user is authenticated
  if (!req.user) {
    res.status(401).json(formatError('Authentication required', 401));
    return;
  }

  // Check if user has admin role
  if (req.user.role !== 'admin') {
    res.status(403).json(formatError('Access denied. Admins only.', 403));
    return;
  }

  // User is an admin, allow access
  next();
};

/**
 * Flexible middleware to authorize specific roles
 * @param roles - Array of allowed roles
 * @returns Middleware function
 * 
 * @example
 * // Allow only mentors and admins
 * router.get('/courses', authorize(['mentor', 'admin']), getCourses);
 * 
 * // Allow all roles
 * router.get('/public', authorize(['student', 'mentor', 'admin']), getPublic);
 */
export const authorize = (roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    // Check if user is authenticated
    if (!req.user) {
      res.status(401).json(formatError('Authentication required', 401));
      return;
    }

    // Check if user's role is in the allowed roles
    if (!roles.includes(req.user.role)) {
      res.status(403).json(formatError('Access denied. Insufficient permissions.', 403));
      return;
    }

    // User has required role, allow access
    next();
  };
};
