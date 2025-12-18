import { Request, Response, NextFunction } from 'express';
import { studentOnly, mentorOnly, adminOnly, authorize } from './rbac.middleware';
import { JWTPayload, UserRole } from '../types';

describe('RBAC Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let responseObject: any;

  beforeEach(() => {
    mockRequest = {
      user: undefined
    };
    responseObject = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    mockResponse = responseObject;
    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('studentOnly', () => {
    it('should allow access for student role', () => {
      // Arrange
      const studentUser: JWTPayload = {
        id: 'student-123', email: 'student@test.com', role: 'student', fullName: 'Test User'
      };
      mockRequest.user = studentUser;

      // Act
      studentOnly(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(responseObject.status).not.toHaveBeenCalled();
    });

    it('should deny access for mentor role', () => {
      // Arrange
      const mentorUser: JWTPayload = {
        id: 'mentor-123', email: 'mentor@test.com', role: 'mentor', fullName: 'Test User'
      };
      mockRequest.user = mentorUser;

      // Act
      studentOnly(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(403);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Access denied. Students only.'
        })
      );
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access for admin role', () => {
      // Arrange
      const adminUser: JWTPayload = {
        id: 'admin-123', email: 'admin@test.com', role: 'admin', fullName: 'Test User'
      };
      mockRequest.user = adminUser;

      // Act
      studentOnly(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(403);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access when user is not authenticated', () => {
      // Arrange
      mockRequest.user = undefined;

      // Act
      studentOnly(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(401);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Authentication required'
        })
      );
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('mentorOnly', () => {
    it('should allow access for mentor role', () => {
      // Arrange
      const mentorUser: JWTPayload = {
        id: 'mentor-123', email: 'mentor@test.com', role: 'mentor', fullName: 'Test User'
      };
      mockRequest.user = mentorUser;

      // Act
      mentorOnly(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(responseObject.status).not.toHaveBeenCalled();
    });

    it('should deny access for student role', () => {
      // Arrange
      const studentUser: JWTPayload = {
        id: 'student-123', email: 'student@test.com', role: 'student', fullName: 'Test User'
      };
      mockRequest.user = studentUser;

      // Act
      mentorOnly(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(403);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Access denied. Mentors only.'
        })
      );
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access when user is not authenticated', () => {
      // Arrange
      mockRequest.user = undefined;

      // Act
      mentorOnly(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(401);
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('adminOnly', () => {
    it('should allow access for admin role', () => {
      // Arrange
      const adminUser: JWTPayload = {
        id: 'admin-123', email: 'admin@test.com', role: 'admin', fullName: 'Test User'
      };
      mockRequest.user = adminUser;

      // Act
      adminOnly(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(responseObject.status).not.toHaveBeenCalled();
    });

    it('should deny access for student role', () => {
      // Arrange
      const studentUser: JWTPayload = {
        id: 'student-123', email: 'student@test.com', role: 'student', fullName: 'Test User'
      };
      mockRequest.user = studentUser;

      // Act
      adminOnly(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(403);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Access denied. Admins only.'
        })
      );
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access for mentor role', () => {
      // Arrange
      const mentorUser: JWTPayload = {
        id: 'mentor-123', email: 'mentor@test.com', role: 'mentor', fullName: 'Test User'
      };
      mockRequest.user = mentorUser;

      // Act
      adminOnly(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(403);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access when user is not authenticated', () => {
      // Arrange
      mockRequest.user = undefined;

      // Act
      adminOnly(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(401);
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('authorize', () => {
    it('should allow access when user has one of the allowed roles', () => {
      // Arrange
      const mentorUser: JWTPayload = {
        id: 'mentor-123', email: 'mentor@test.com', role: 'mentor', fullName: 'Test User'
      };
      mockRequest.user = mentorUser;
      const allowedRoles: UserRole[] = ['mentor', 'admin'];

      // Act
      authorize(allowedRoles)(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(responseObject.status).not.toHaveBeenCalled();
    });

    it('should allow access when user is admin (has all of the allowed roles)', () => {
      // Arrange
      const adminUser: JWTPayload = {
        id: 'admin-123', email: 'admin@test.com', role: 'admin', fullName: 'Test User'
      };
      mockRequest.user = adminUser;
      const allowedRoles: UserRole[] = ['mentor', 'admin'];

      // Act
      authorize(allowedRoles)(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(responseObject.status).not.toHaveBeenCalled();
    });

    it('should deny access when user role is not in allowed roles', () => {
      // Arrange
      const studentUser: JWTPayload = {
        id: 'student-123', email: 'student@test.com', role: 'student', fullName: 'Test User'
      };
      mockRequest.user = studentUser;
      const allowedRoles: UserRole[] = ['mentor', 'admin'];

      // Act
      authorize(allowedRoles)(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(403);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Access denied. Insufficient permissions.'
        })
      );
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access when user is not authenticated', () => {
      // Arrange
      mockRequest.user = undefined;
      const allowedRoles: UserRole[] = ['mentor', 'admin'];

      // Act
      authorize(allowedRoles)(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(401);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Authentication required'
        })
      );
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should allow single role in authorize', () => {
      // Arrange
      const studentUser: JWTPayload = {
        id: 'student-123', email: 'student@test.com', role: 'student', fullName: 'Test User'
      };
      mockRequest.user = studentUser;
      const allowedRoles: UserRole[] = ['student'];

      // Act
      authorize(allowedRoles)(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(responseObject.status).not.toHaveBeenCalled();
    });

    it('should handle all three roles in authorize', () => {
      // Arrange
      const mentorUser: JWTPayload = {
        id: 'mentor-123', email: 'mentor@test.com', role: 'mentor', fullName: 'Test User'
      };
      mockRequest.user = mentorUser;
      const allowedRoles: UserRole[] = ['student', 'mentor', 'admin'];

      // Act
      authorize(allowedRoles)(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(responseObject.status).not.toHaveBeenCalled();
    });
  });
});

