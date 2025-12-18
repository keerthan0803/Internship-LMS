import { Request, Response } from 'express';
import * as authController from './auth.controller';
import pool from '../config/database';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Mock dependencies
jest.mock('../config/database');
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

describe('Auth Controller', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let responseObject: any;

  beforeEach(() => {
    mockRequest = {};
    responseObject = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    mockResponse = responseObject;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should successfully register a new student', async () => {
      // Arrange
      mockRequest.body = {
        email: 'student@test.com',
        password: 'Student@123',
        full_name: 'Test Student'
      };

      const mockQuery = jest.fn()
        .mockResolvedValueOnce({ rows: [] }) // Email check - no existing user
        .mockResolvedValueOnce({ // Insert new user
          rows: [{
            id: 'user-uuid-123',
            email: 'student@test.com',
            role: 'student',
            full_name: 'Test Student',
            is_approved: false,
            created_at: new Date()
          }]
        });
      
      (pool.query as jest.Mock) = mockQuery;
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      (jwt.sign as jest.Mock).mockReturnValue('fake-jwt-token');

      // Act
      await authController.register(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(201);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'success',
          message: 'Student registered successfully',
          data: expect.objectContaining({
            user: expect.objectContaining({
              email: 'student@test.com',
              role: 'student'
            }),
            token: 'fake-jwt-token'
          })
        })
      );
    });

    it('should reject registration if email already exists', async () => {
      // Arrange
      mockRequest.body = {
        email: 'existing@test.com',
        password: 'Student@123',
        full_name: 'Test Student'
      };

      const mockQuery = jest.fn()
        .mockResolvedValueOnce({ rows: [{ id: 'existing-user' }] }); // Email exists
      
      (pool.query as jest.Mock) = mockQuery;

      // Act
      await authController.register(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(400);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Email already registered'
        })
      );
    });

    it('should reject registration with invalid email', async () => {
      // Arrange
      mockRequest.body = {
        email: 'invalid-email',
        password: 'Student@123',
        full_name: 'Test Student'
      };

      // Act
      await authController.register(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(400);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Invalid email format'
        })
      );
    });

    it('should reject registration with weak password', async () => {
      // Arrange
      mockRequest.body = {
        email: 'student@test.com',
        password: 'weak',
        full_name: 'Test Student'
      };

      // Act
      await authController.register(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(400);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number'
        })
      );
    });

    it('should reject registration with missing fields', async () => {
      // Arrange
      mockRequest.body = {
        email: 'student@test.com'
        // Missing password and full_name
      };

      // Act
      await authController.register(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(400);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: expect.stringContaining('required')
        })
      );
    });
  });

  describe('login', () => {
    it('should successfully login with valid credentials', async () => {
      // Arrange
      mockRequest.body = {
        email: 'admin@internshiplms.com',
        password: 'Admin@123'
      };

      const mockUser = {
        id: 'admin-uuid',
        email: 'admin@internshiplms.com',
        password_hash: 'hashed_admin_password',
        role: 'admin',
        full_name: 'System Administrator',
        is_approved: true
      };

      const mockQuery = jest.fn()
        .mockResolvedValueOnce({ rows: [mockUser] }); // Find user
      
      (pool.query as jest.Mock) = mockQuery;
      (bcrypt.compare as jest.Mock).mockResolvedValue(true); // Password matches
      (jwt.sign as jest.Mock).mockReturnValue('fake-jwt-token');

      // Act
      await authController.login(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(200);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'success',
          message: 'Login successful',
          data: expect.objectContaining({
            user: expect.objectContaining({
              email: 'admin@internshiplms.com',
              role: 'admin'
            }),
            token: 'fake-jwt-token'
          })
        })
      );
    });

    it('should reject login with non-existent email', async () => {
      // Arrange
      mockRequest.body = {
        email: 'nonexistent@test.com',
        password: 'Password@123'
      };

      const mockQuery = jest.fn()
        .mockResolvedValueOnce({ rows: [] }); // User not found
      
      (pool.query as jest.Mock) = mockQuery;

      // Act
      await authController.login(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(401);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Invalid email or password'
        })
      );
    });

    it('should reject login with incorrect password', async () => {
      // Arrange
      mockRequest.body = {
        email: 'student@test.com',
        password: 'WrongPassword@123'
      };

      const mockUser = {
        id: 'student-uuid',
        email: 'student@test.com',
        password_hash: 'hashed_password',
        role: 'student',
        full_name: 'Test Student',
        is_approved: false
      };

      const mockQuery = jest.fn()
        .mockResolvedValueOnce({ rows: [mockUser] });
      
      (pool.query as jest.Mock) = mockQuery;
      (bcrypt.compare as jest.Mock).mockResolvedValue(false); // Password doesn't match

      // Act
      await authController.login(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(401);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Invalid email or password'
        })
      );
    });

    it('should reject login for unapproved mentor', async () => {
      // Arrange
      mockRequest.body = {
        email: 'mentor@test.com',
        password: 'Mentor@123'
      };

      const mockMentor = {
        id: 'mentor-uuid',
        email: 'mentor@test.com',
        password_hash: 'hashed_password',
        role: 'mentor',
        full_name: 'Test Mentor',
        is_approved: false // Not approved yet
      };

      const mockQuery = jest.fn()
        .mockResolvedValueOnce({ rows: [mockMentor] });
      
      (pool.query as jest.Mock) = mockQuery;
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      // Act
      await authController.login(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(403);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: 'Your mentor account is pending approval'
        })
      );
    });

    it('should allow login for approved mentor', async () => {
      // Arrange
      mockRequest.body = {
        email: 'mentor@test.com',
        password: 'Mentor@123'
      };

      const mockMentor = {
        id: 'mentor-uuid',
        email: 'mentor@test.com',
        password_hash: 'hashed_password',
        role: 'mentor',
        full_name: 'Test Mentor',
        is_approved: true // Approved
      };

      const mockQuery = jest.fn()
        .mockResolvedValueOnce({ rows: [mockMentor] });
      
      (pool.query as jest.Mock) = mockQuery;
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue('fake-jwt-token');

      // Act
      await authController.login(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(200);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'success',
          data: expect.objectContaining({
            user: expect.objectContaining({
              role: 'mentor',
              email: 'mentor@test.com'
            })
          })
        })
      );
    });

    it('should reject login with missing credentials', async () => {
      // Arrange
      mockRequest.body = {
        email: 'student@test.com'
        // Missing password
      };

      // Act
      await authController.login(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseObject.status).toHaveBeenCalledWith(400);
      expect(responseObject.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          message: expect.stringContaining('required')
        })
      );
    });
  });
});
