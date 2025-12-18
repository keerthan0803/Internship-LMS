import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authenticateToken } from './auth.middleware';
import { JWTPayload } from '../types';

// Mock jwt
jest.mock('jsonwebtoken');

describe('Auth Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let responseObject: any;

  beforeEach(() => {
    mockRequest = {
      headers: {}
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

  describe('authenticateToken', () => {
    it('should authenticate valid JWT token', () => {
      // Arrange
      const mockPayload: JWTPayload = {
        id: 'user-uuid-123',
        email: 'test@example.com',
        role: 'student',
        fullName: 'Test User',
      };

      mockRequest.headers = {
        authorization: 'Bearer valid-token-here'
      };

      (jwt.verify as jest.Mock).mockReturnValue(mockPayload);

      // Act
      authenticateToken(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(jwt.verify).toHaveBeenCalledWith('valid-token-here', 'default-secret');
      expect(mockRequest.user).toEqual(mockPayload);
      expect(mockNext).toHaveBeenCalled();
      expect(responseObject.status).not.toHaveBeenCalled();
    });

    it('should reject request without authorization header', () => {
      // Arrange
      mockRequest.headers = {}; // No authorization header

      // Act
      authenticateToken(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(401);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'No token provided'
        })
      );
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should reject request with malformed authorization header (missing Bearer)', () => {
      // Arrange
      mockRequest.headers = {
        authorization: 'just-a-token-without-bearer'
      };

      // Act
      authenticateToken(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(401);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'No token provided'
        })
      );
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should reject request with invalid JWT token', () => {
      // Arrange
      mockRequest.headers = {
        authorization: 'Bearer invalid-token'
      };

      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      // Act
      authenticateToken(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(401);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Invalid or expired token'
        })
      );
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should reject request with expired JWT token', () => {
      // Arrange
      mockRequest.headers = {
        authorization: 'Bearer expired-token'
      };

      const expiredError = new Error('jwt expired');
      expiredError.name = 'TokenExpiredError';
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw expiredError;
      });

      // Act
      authenticateToken(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(401);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Invalid or expired token'
        })
      );
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should attach user data to request object', () => {
      // Arrange
      const mockPayload: JWTPayload = {
        id: 'admin-456',
        email: 'admin@test.com',
        role: 'admin',
        fullName: 'Admin Test',
      };

      mockRequest.headers = {
        authorization: 'Bearer valid-admin-token'
      };

      (jwt.verify as jest.Mock).mockReturnValue(mockPayload);

      // Act
      authenticateToken(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRequest.user).toEqual({
        id: 'admin-456',
        email: 'admin@test.com',
        role: 'admin',
        fullName: 'Admin Test',
      });
      expect(mockNext).toHaveBeenCalled();
    });
  });
});
