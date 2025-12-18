import { Request, Response } from 'express';
import * as assignmentController from './assignment.controller';
import pool from '../config/database';

// Mock the database pool
jest.mock('../config/database', () => ({
  query: jest.fn(),
}));

describe('Assignment Controller', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn(() => ({ json: jsonMock }));
    
    mockRequest = {
      user: {
        id: 'mentor-uuid-123',
        email: 'mentor@test.com',
        role: 'mentor',
        fullName: 'Test Mentor',
      },
      body: {},
      params: {},
    };
    
    mockResponse = {
      status: statusMock as any,
      json: jsonMock,
    };

    jest.clearAllMocks();
  });

  describe('assignCourse', () => {
    it('should successfully assign course as mentor (own course)', async () => {
      mockRequest.body = {
        student_id: 'student-uuid-1',
        course_id: 'course-uuid-1',
      };

      // Mock course ownership check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{ mentor_id: 'mentor-uuid-123' }],
      });

      // Mock assignment creation
      const mockAssignment = {
        id: 'assignment-uuid-1',
        student_id: 'student-uuid-1',
        course_id: 'course-uuid-1',
        assigned_at: new Date(),
      };

      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [mockAssignment],
      });

      await assignmentController.assignCourse(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'Course assigned successfully',
        data: { assignment: mockAssignment },
      });
    });

    it('should successfully assign course as admin (any course)', async () => {
      mockRequest.user!.role = 'admin';
      mockRequest.body = {
        student_id: 'student-uuid-1',
        course_id: 'course-uuid-2',
      };

      // Mock course exists check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{ id: 'course-uuid-2', mentor_id: 'different-mentor' }],
      });

      // Mock assignment creation
      const mockAssignment = {
        id: 'assignment-uuid-2',
        student_id: 'student-uuid-1',
        course_id: 'course-uuid-2',
        assigned_at: new Date(),
      };

      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [mockAssignment],
      });

      await assignmentController.assignCourse(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(201);
    });

    it('should reject assignment without student_id', async () => {
      mockRequest.body = {
        course_id: 'course-uuid-1',
      };

      await assignmentController.assignCourse(mockRequest as Request, mockResponse as Response);

      expect(pool.query).not.toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Student ID and Course ID are required',
      });
    });

    it('should reject assignment if course not found', async () => {
      mockRequest.body = {
        student_id: 'student-uuid-1',
        course_id: 'non-existent-course',
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await assignmentController.assignCourse(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Course not found',
      });
    });

    it('should reject if mentor tries to assign someone else\'s course', async () => {
      mockRequest.body = {
        student_id: 'student-uuid-1',
        course_id: 'course-uuid-1',
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [{ mentor_id: 'different-mentor-uuid' }],
      });

      await assignmentController.assignCourse(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'You can only assign your own courses',
      });
    });

    it('should handle duplicate assignment error', async () => {
      mockRequest.body = {
        student_id: 'student-uuid-1',
        course_id: 'course-uuid-1',
      };

      // Mock course check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{ mentor_id: 'mentor-uuid-123' }],
      });

      // Mock duplicate error
      const duplicateError: any = new Error('duplicate key value');
      duplicateError.code = '23505';
      (pool.query as jest.Mock).mockRejectedValueOnce(duplicateError);

      await assignmentController.assignCourse(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(409);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Student is already assigned to this course',
      });
    });
  });

  describe('removeAssignment', () => {
    it('should successfully remove assignment as mentor (own course)', async () => {
      mockRequest.params = { id: 'assignment-uuid-1' };

      // Mock assignment check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{
          id: 'assignment-uuid-1',
          student_id: 'student-uuid-1',
          course_id: 'course-uuid-1',
          mentor_id: 'mentor-uuid-123',
        }],
      });

      // Mock delete
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rowCount: 1,
      });

      await assignmentController.removeAssignment(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'Assignment removed successfully',
      });
    });

    it('should successfully remove assignment as admin', async () => {
      mockRequest.user!.role = 'admin';
      mockRequest.params = { id: 'assignment-uuid-1' };

      // Mock assignment check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{
          id: 'assignment-uuid-1',
          mentor_id: 'different-mentor',
        }],
      });

      // Mock delete
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rowCount: 1,
      });

      await assignmentController.removeAssignment(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
    });

    it('should reject if assignment not found', async () => {
      mockRequest.params = { id: 'non-existent-assignment' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await assignmentController.removeAssignment(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Assignment not found',
      });
    });

    it('should reject if mentor tries to remove assignment for another mentor\'s course', async () => {
      mockRequest.params = { id: 'assignment-uuid-1' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [{
          id: 'assignment-uuid-1',
          mentor_id: 'different-mentor-uuid',
        }],
      });

      await assignmentController.removeAssignment(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'You can only remove assignments for your own courses',
      });
    });
  });

  describe('getCourseAssignments', () => {
    it('should return assignments for mentor\'s course', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };

      // Mock course ownership check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{ mentor_id: 'mentor-uuid-123' }],
      });

      const mockAssignments = [
        {
          id: 'assignment-uuid-1',
          student_id: 'student-uuid-1',
          student_name: 'Student One',
          student_email: 'student1@test.com',
          assigned_at: new Date(),
        },
      ];

      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: mockAssignments,
      });

      await assignmentController.getCourseAssignments(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { assignments: mockAssignments },
      });
    });

    it('should return assignments for admin (any course)', async () => {
      mockRequest.user!.role = 'admin';
      mockRequest.params = { courseId: 'course-uuid-1' };

      // Mock course check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{ mentor_id: 'different-mentor' }],
      });

      const mockAssignments = [
        {
          id: 'assignment-uuid-1',
          student_id: 'student-uuid-1',
          student_name: 'Student One',
          student_email: 'student1@test.com',
          assigned_at: new Date(),
        },
      ];

      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: mockAssignments,
      });

      await assignmentController.getCourseAssignments(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
    });

    it('should reject if course not found', async () => {
      mockRequest.params = { courseId: 'non-existent-course' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await assignmentController.getCourseAssignments(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });

    it('should reject if mentor tries to view assignments for another mentor\'s course', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [{ mentor_id: 'different-mentor-uuid' }],
      });

      await assignmentController.getCourseAssignments(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
    });
  });

  describe('getMyAssignments', () => {
    it('should return student\'s own assignments', async () => {
      mockRequest.user!.role = 'student';
      mockRequest.user!.id = 'student-uuid-1';

      const mockAssignments = [
        {
          id: 'assignment-uuid-1',
          course_id: 'course-uuid-1',
          course_title: 'TypeScript Basics',
          course_description: 'Learn TypeScript',
          mentor_name: 'Mentor Name',
          assigned_at: new Date(),
        },
      ];

      (pool.query as jest.Mock).mockResolvedValue({
        rows: mockAssignments,
      });

      await assignmentController.getMyAssignments(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { assignments: mockAssignments },
      });
    });

    it('should return empty array if student has no assignments', async () => {
      mockRequest.user!.role = 'student';

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await assignmentController.getMyAssignments(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { assignments: [] },
      });
    });
  });
});
