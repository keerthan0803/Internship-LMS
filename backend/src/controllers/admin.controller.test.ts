import { Request, Response } from 'express';
import * as adminController from './admin.controller';
import pool from '../config/database';

// Mock the database pool
jest.mock('../config/database', () => ({
  query: jest.fn(),
}));

describe('Admin Controller', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn(() => ({ json: jsonMock }));
    
    mockRequest = {
      user: {
        id: 'admin-uuid-123',
        email: 'admin@test.com',
        role: 'admin',
        fullName: 'Admin User',
      },
      body: {},
      params: {},
      query: {},
    };
    
    mockResponse = {
      status: statusMock as any,
      json: jsonMock,
    };

    jest.clearAllMocks();
  });

  describe('approveMentor', () => {
    it('should successfully approve a mentor', async () => {
      mockRequest.params = { id: 'mentor-uuid-123' };

      const mockMentor = {
        id: 'mentor-uuid-123',
        email: 'mentor@test.com',
        full_name: 'Test Mentor',
        role: 'mentor',
        is_approved: true,
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [mockMentor],
      });

      await adminController.approveMentor(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'Mentor approved successfully',
        data: { user: mockMentor },
      });
    });

    it('should reject if mentor not found', async () => {
      mockRequest.params = { id: 'non-existent-mentor' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await adminController.approveMentor(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Mentor not found',
      });
    });
  });

  describe('rejectMentor', () => {
    it('should successfully reject a mentor', async () => {
      mockRequest.params = { id: 'mentor-uuid-123' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [{ id: 'mentor-uuid-123' }],
      });

      await adminController.rejectMentor(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'Mentor registration rejected and user deleted',
      });
    });

    it('should reject if mentor not found', async () => {
      mockRequest.params = { id: 'non-existent-mentor' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await adminController.rejectMentor(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Mentor not found',
      });
    });
  });

  describe('getAllUsers', () => {
    it('should return all users without filters', async () => {
      const mockUsers = [
        {
          id: 'user-1',
          email: 'student@test.com',
          full_name: 'Student User',
          role: 'student',
          is_approved: true,
          created_at: new Date(),
        },
        {
          id: 'user-2',
          email: 'mentor@test.com',
          full_name: 'Mentor User',
          role: 'mentor',
          is_approved: true,
          created_at: new Date(),
        },
      ];

      (pool.query as jest.Mock).mockResolvedValue({
        rows: mockUsers,
      });

      await adminController.getAllUsers(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { users: mockUsers },
      });
    });

    it('should filter users by role', async () => {
      mockRequest.query = { role: 'mentor' };

      const mockMentors = [
        {
          id: 'user-2',
          email: 'mentor@test.com',
          full_name: 'Mentor User',
          role: 'mentor',
          is_approved: true,
          created_at: new Date(),
        },
      ];

      (pool.query as jest.Mock).mockResolvedValue({
        rows: mockMentors,
      });

      await adminController.getAllUsers(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { users: mockMentors },
      });
    });

    it('should filter users by approval status', async () => {
      mockRequest.query = { approved: 'false' };

      const mockPendingMentors = [
        {
          id: 'user-3',
          email: 'pending@test.com',
          full_name: 'Pending Mentor',
          role: 'mentor',
          is_approved: false,
          created_at: new Date(),
        },
      ];

      (pool.query as jest.Mock).mockResolvedValue({
        rows: mockPendingMentors,
      });

      await adminController.getAllUsers(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { users: mockPendingMentors },
      });
    });

    it('should filter by both role and approval status', async () => {
      mockRequest.query = { role: 'mentor', approved: 'false' };

      const mockPendingMentors = [
        {
          id: 'user-3',
          email: 'pending@test.com',
          full_name: 'Pending Mentor',
          role: 'mentor',
          is_approved: false,
          created_at: new Date(),
        },
      ];

      (pool.query as jest.Mock).mockResolvedValue({
        rows: mockPendingMentors,
      });

      await adminController.getAllUsers(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
    });
  });

  describe('updateUserRole', () => {
    it('should successfully update user role', async () => {
      mockRequest.params = { id: 'user-uuid-123' };
      mockRequest.body = { role: 'mentor' };

      const mockUpdatedUser = {
        id: 'user-uuid-123',
        email: 'user@test.com',
        full_name: 'Test User',
        role: 'mentor',
        is_approved: true,
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [mockUpdatedUser],
      });

      await adminController.updateUserRole(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'User role updated successfully',
        data: { user: mockUpdatedUser },
      });
    });

    it('should reject without role in body', async () => {
      mockRequest.params = { id: 'user-uuid-123' };
      mockRequest.body = {};

      await adminController.updateUserRole(mockRequest as Request, mockResponse as Response);

      expect(pool.query).not.toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Role is required',
      });
    });

    it('should reject with invalid role', async () => {
      mockRequest.params = { id: 'user-uuid-123' };
      mockRequest.body = { role: 'invalid-role' };

      await adminController.updateUserRole(mockRequest as Request, mockResponse as Response);

      expect(pool.query).not.toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Invalid role. Must be student, mentor, or admin',
      });
    });

    it('should reject if user not found', async () => {
      mockRequest.params = { id: 'non-existent-user' };
      mockRequest.body = { role: 'mentor' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await adminController.updateUserRole(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'User not found',
      });
    });
  });

  describe('deleteUser', () => {
    it('should successfully delete a user', async () => {
      mockRequest.params = { id: 'user-uuid-123' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [{ id: 'user-uuid-123' }],
      });

      await adminController.deleteUser(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'User deleted successfully',
      });
    });

    it('should reject if user not found', async () => {
      mockRequest.params = { id: 'non-existent-user' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await adminController.deleteUser(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'User not found',
      });
    });

    it('should prevent admin from deleting themselves', async () => {
      mockRequest.params = { id: 'admin-uuid-123' };

      await adminController.deleteUser(mockRequest as Request, mockResponse as Response);

      expect(pool.query).not.toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'You cannot delete your own account',
      });
    });
  });
});
