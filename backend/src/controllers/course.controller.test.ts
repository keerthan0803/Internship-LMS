import { Request, Response } from 'express';
import * as courseController from './course.controller';
import pool from '../config/database';

// Mock the database pool
jest.mock('../config/database', () => ({
  query: jest.fn(),
}));

describe('Course Controller', () => {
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

  describe('createCourse', () => {
    it('should successfully create a course', async () => {
      mockRequest.body = {
        title: 'Introduction to TypeScript',
        description: 'Learn TypeScript from scratch',
      };

      const mockCourse = {
        id: 'course-uuid-1',
        title: 'Introduction to TypeScript',
        description: 'Learn TypeScript from scratch',
        mentor_id: 'mentor-uuid-123',
        created_at: new Date(),
        updated_at: new Date(),
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [mockCourse],
      });

      await courseController.createCourse(mockRequest as Request, mockResponse as Response);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO courses'),
        ['Introduction to TypeScript', 'Learn TypeScript from scratch', 'mentor-uuid-123']
      );
      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'Course created successfully',
        data: { course: mockCourse },
      });
    });

    it('should reject course creation without title', async () => {
      mockRequest.body = {
        description: 'No title provided',
      };

      await courseController.createCourse(mockRequest as Request, mockResponse as Response);

      expect(pool.query).not.toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Title is required',
      });
    });

    it('should create course without description', async () => {
      mockRequest.body = {
        title: 'TypeScript Basics',
      };

      const mockCourse = {
        id: 'course-uuid-2',
        title: 'TypeScript Basics',
        description: null,
        mentor_id: 'mentor-uuid-123',
        created_at: new Date(),
        updated_at: new Date(),
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [mockCourse],
      });

      await courseController.createCourse(mockRequest as Request, mockResponse as Response);

      expect(pool.query).toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(201);
    });

    it('should handle database errors', async () => {
      mockRequest.body = {
        title: 'Test Course',
        description: 'Test Description',
      };

      (pool.query as jest.Mock).mockRejectedValue(new Error('Database error'));

      await courseController.createCourse(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to create course',
      });
    });
  });

  describe('updateCourse', () => {
    it('should successfully update own course', async () => {
      mockRequest.params = { id: 'course-uuid-1' };
      mockRequest.body = {
        title: 'Updated Title',
        description: 'Updated Description',
      };

      // Mock ownership check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{ mentor_id: 'mentor-uuid-123' }],
      });

      // Mock update
      const updatedCourse = {
        id: 'course-uuid-1',
        title: 'Updated Title',
        description: 'Updated Description',
        mentor_id: 'mentor-uuid-123',
        created_at: new Date(),
        updated_at: new Date(),
      };

      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [updatedCourse],
      });

      await courseController.updateCourse(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'Course updated successfully',
        data: { course: updatedCourse },
      });
    });

    it('should reject update if course not found', async () => {
      mockRequest.params = { id: 'non-existent-course' };
      mockRequest.body = {
        title: 'Updated Title',
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await courseController.updateCourse(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Course not found',
      });
    });

    it('should reject update if not course owner', async () => {
      mockRequest.params = { id: 'course-uuid-1' };
      mockRequest.body = {
        title: 'Updated Title',
      };

      // Mock ownership check - different mentor
      (pool.query as jest.Mock).mockResolvedValue({
        rows: [{ mentor_id: 'different-mentor-uuid' }],
      });

      await courseController.updateCourse(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'You are not authorized to update this course',
      });
    });

    it('should reject update without title or description', async () => {
      mockRequest.params = { id: 'course-uuid-1' };
      mockRequest.body = {};

      await courseController.updateCourse(mockRequest as Request, mockResponse as Response);

      expect(pool.query).not.toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'At least one field (title or description) is required',
      });
    });
  });

  describe('deleteCourse', () => {
    it('should successfully delete own course', async () => {
      mockRequest.params = { id: 'course-uuid-1' };

      // Mock ownership check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{ mentor_id: 'mentor-uuid-123' }],
      });

      // Mock delete
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rowCount: 1,
      });

      await courseController.deleteCourse(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'Course deleted successfully',
      });
    });

    it('should reject delete if course not found', async () => {
      mockRequest.params = { id: 'non-existent-course' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await courseController.deleteCourse(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Course not found',
      });
    });

    it('should reject delete if not course owner', async () => {
      mockRequest.params = { id: 'course-uuid-1' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [{ mentor_id: 'different-mentor-uuid' }],
      });

      await courseController.deleteCourse(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'You are not authorized to delete this course',
      });
    });
  });

  describe('getMentorCourses', () => {
    it('should return all courses for the mentor', async () => {
      const mockCourses = [
        {
          id: 'course-uuid-1',
          title: 'Course 1',
          description: 'Description 1',
          mentor_id: 'mentor-uuid-123',
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 'course-uuid-2',
          title: 'Course 2',
          description: 'Description 2',
          mentor_id: 'mentor-uuid-123',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      (pool.query as jest.Mock).mockResolvedValue({
        rows: mockCourses,
      });

      await courseController.getMentorCourses(mockRequest as Request, mockResponse as Response);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM courses WHERE mentor_id'),
        ['mentor-uuid-123']
      );
      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { courses: mockCourses },
      });
    });

    it('should return empty array if mentor has no courses', async () => {
      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await courseController.getMentorCourses(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { courses: [] },
      });
    });
  });

  describe('getCourseById', () => {
    it('should return course details with mentor info', async () => {
      mockRequest.params = { id: 'course-uuid-1' };

      const mockCourseData = {
        id: 'course-uuid-1',
        title: 'Test Course',
        description: 'Test Description',
        mentor_id: 'mentor-uuid-123',
        mentor_name: 'Test Mentor',
        mentor_email: 'mentor@test.com',
        created_at: new Date(),
        updated_at: new Date(),
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [mockCourseData],
      });

      await courseController.getCourseById(mockRequest as Request, mockResponse as Response);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('JOIN users'),
        ['course-uuid-1']
      );
      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { course: mockCourseData },
      });
    });

    it('should return 404 if course not found', async () => {
      mockRequest.params = { id: 'non-existent-course' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await courseController.getCourseById(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Course not found',
      });
    });
  });
});
