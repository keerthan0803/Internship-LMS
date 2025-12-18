import { Request, Response } from 'express';
import * as progressController from './progress.controller';
import pool from '../config/database';

// Mock the database pool
jest.mock('../config/database', () => ({
  query: jest.fn(),
}));

describe('Progress Controller', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn(() => ({ json: jsonMock }));
    
    mockRequest = {
      user: {
        id: 'student-uuid-123',
        email: 'student@test.com',
        role: 'student',
        fullName: 'Test Student',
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

  describe('markChapterComplete', () => {
    it('should successfully mark chapter as complete', async () => {
      mockRequest.body = {
        chapter_id: 'chapter-uuid-1',
      };

      // Mock chapter and assignment check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{
          chapter_id: 'chapter-uuid-1',
          course_id: 'course-uuid-1',
        }],
      });

      // Mock progress creation
      const mockProgress = {
        id: 'progress-uuid-1',
        student_id: 'student-uuid-123',
        chapter_id: 'chapter-uuid-1',
        completed: true,
        completed_at: new Date(),
      };

      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [mockProgress],
      });

      await progressController.markChapterComplete(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'Chapter marked as complete',
        data: { progress: mockProgress },
      });
    });

    it('should reject without chapter_id', async () => {
      mockRequest.body = {};

      await progressController.markChapterComplete(mockRequest as Request, mockResponse as Response);

      expect(pool.query).not.toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Chapter ID is required',
      });
    });

    it('should reject if chapter not found', async () => {
      mockRequest.body = {
        chapter_id: 'non-existent-chapter',
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await progressController.markChapterComplete(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Chapter not found or you are not assigned to this course',
      });
    });

    it('should reject if student not assigned to course', async () => {
      mockRequest.body = {
        chapter_id: 'chapter-uuid-1',
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await progressController.markChapterComplete(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });

    it('should handle duplicate completion (already completed)', async () => {
      mockRequest.body = {
        chapter_id: 'chapter-uuid-1',
      };

      // Mock check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{
          chapter_id: 'chapter-uuid-1',
          course_id: 'course-uuid-1',
        }],
      });

      // Mock duplicate error
      const duplicateError: any = new Error('duplicate key value');
      duplicateError.code = '23505';
      (pool.query as jest.Mock).mockRejectedValueOnce(duplicateError);

      await progressController.markChapterComplete(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(409);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Chapter already marked as complete',
      });
    });
  });

  describe('getCourseProgress', () => {
    it('should return student progress for a course', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };

      // Mock assignment check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{ student_id: 'student-uuid-123' }],
      });

      const mockProgress = {
        total_chapters: 5,
        completed_chapters: 3,
        completion_percentage: 60,
        chapters: [
          {
            chapter_id: 'chapter-uuid-1',
            chapter_title: 'Chapter 1',
            sequence_order: 1,
            completed: true,
            completed_at: new Date(),
          },
          {
            chapter_id: 'chapter-uuid-2',
            chapter_title: 'Chapter 2',
            sequence_order: 2,
            completed: true,
            completed_at: new Date(),
          },
          {
            chapter_id: 'chapter-uuid-3',
            chapter_title: 'Chapter 3',
            sequence_order: 3,
            completed: true,
            completed_at: new Date(),
          },
          {
            chapter_id: 'chapter-uuid-4',
            chapter_title: 'Chapter 4',
            sequence_order: 4,
            completed: false,
            completed_at: null,
          },
          {
            chapter_id: 'chapter-uuid-5',
            chapter_title: 'Chapter 5',
            sequence_order: 5,
            completed: false,
            completed_at: null,
          },
        ],
      };

      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: mockProgress.chapters,
      });

      await progressController.getCourseProgress(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          total_chapters: 5,
          completed_chapters: 3,
          completion_percentage: 60,
          chapters: expect.any(Array),
        }),
      });
    });

    it('should reject if student not assigned to course', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await progressController.getCourseProgress(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'You are not assigned to this course',
      });
    });

    it('should return 0% progress for course with no chapters', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };

      // Mock assignment check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{ student_id: 'student-uuid-123' }],
      });

      // Mock empty chapters
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [],
      });

      await progressController.getCourseProgress(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          total_chapters: 0,
          completed_chapters: 0,
          completion_percentage: 0,
        }),
      });
    });
  });

  describe('getMyProgress', () => {
    it('should return student progress across all assigned courses', async () => {
      const mockCourses = [
        {
          course_id: 'course-uuid-1',
          course_title: 'TypeScript Basics',
          mentor_name: 'Mentor One',
          total_chapters: 5,
          completed_chapters: 3,
          completion_percentage: 60,
        },
        {
          course_id: 'course-uuid-2',
          course_title: 'Advanced TypeScript',
          mentor_name: 'Mentor Two',
          total_chapters: 10,
          completed_chapters: 10,
          completion_percentage: 100,
        },
      ];

      (pool.query as jest.Mock).mockResolvedValue({
        rows: mockCourses,
      });

      await progressController.getMyProgress(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { courses: mockCourses },
      });
    });

    it('should return empty array if student has no assignments', async () => {
      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await progressController.getMyProgress(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { courses: [] },
      });
    });
  });
});
