import { Request, Response } from 'express';
import * as chapterController from './chapter.controller';
import pool from '../config/database';

// Mock the database pool
jest.mock('../config/database', () => ({
  query: jest.fn(),
}));

describe('Chapter Controller', () => {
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

  describe('createChapter', () => {
    it('should successfully create a chapter', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };
      mockRequest.body = {
        title: 'Introduction to TypeScript',
        content: 'TypeScript is a typed superset of JavaScript...',
      };

      // Mock course ownership check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{ mentor_id: 'mentor-uuid-123' }],
      });

      // Mock get max sequence order
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{ max: 2 }],
      });

      // Mock chapter creation
      const mockChapter = {
        id: 'chapter-uuid-1',
        course_id: 'course-uuid-1',
        title: 'Introduction to TypeScript',
        content: 'TypeScript is a typed superset of JavaScript...',
        sequence_order: 3,
        created_at: new Date(),
      };

      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [mockChapter],
      });

      await chapterController.createChapter(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'Chapter created successfully',
        data: { chapter: mockChapter },
      });
    });

    it('should reject chapter creation without title', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };
      mockRequest.body = {
        content: 'No title provided',
      };

      await chapterController.createChapter(mockRequest as Request, mockResponse as Response);

      expect(pool.query).not.toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Title and content are required',
      });
    });

    it('should reject chapter creation without content', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };
      mockRequest.body = {
        title: 'Test Chapter',
      };

      await chapterController.createChapter(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Title and content are required',
      });
    });

    it('should reject if course not found', async () => {
      mockRequest.params = { courseId: 'non-existent-course' };
      mockRequest.body = {
        title: 'Test Chapter',
        content: 'Test content',
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await chapterController.createChapter(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Course not found',
      });
    });

    it('should reject if not course owner', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };
      mockRequest.body = {
        title: 'Test Chapter',
        content: 'Test content',
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [{ mentor_id: 'different-mentor-uuid' }],
      });

      await chapterController.createChapter(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'You are not authorized to add chapters to this course',
      });
    });
  });

  describe('updateChapter', () => {
    it('should successfully update a chapter', async () => {
      mockRequest.params = { id: 'chapter-uuid-1' };
      mockRequest.body = {
        title: 'Updated Title',
        content: 'Updated content',
      };

      // Mock chapter with course check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{
          id: 'chapter-uuid-1',
          course_id: 'course-uuid-1',
          mentor_id: 'mentor-uuid-123',
        }],
      });

      // Mock update
      const updatedChapter = {
        id: 'chapter-uuid-1',
        course_id: 'course-uuid-1',
        title: 'Updated Title',
        content: 'Updated content',
        sequence_order: 1,
        created_at: new Date(),
      };

      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [updatedChapter],
      });

      await chapterController.updateChapter(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'Chapter updated successfully',
        data: { chapter: updatedChapter },
      });
    });

    it('should reject update if chapter not found', async () => {
      mockRequest.params = { id: 'non-existent-chapter' };
      mockRequest.body = {
        title: 'Updated Title',
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await chapterController.updateChapter(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Chapter not found',
      });
    });

    it('should reject update if not course owner', async () => {
      mockRequest.params = { id: 'chapter-uuid-1' };
      mockRequest.body = {
        title: 'Updated Title',
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [{
          id: 'chapter-uuid-1',
          course_id: 'course-uuid-1',
          mentor_id: 'different-mentor-uuid',
        }],
      });

      await chapterController.updateChapter(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'You are not authorized to update this chapter',
      });
    });

    it('should reject update without any fields', async () => {
      mockRequest.params = { id: 'chapter-uuid-1' };
      mockRequest.body = {};

      await chapterController.updateChapter(mockRequest as Request, mockResponse as Response);

      expect(pool.query).not.toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'At least one field is required to update',
      });
    });
  });

  describe('deleteChapter', () => {
    it('should successfully delete a chapter', async () => {
      mockRequest.params = { id: 'chapter-uuid-1' };

      // Mock chapter check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{
          id: 'chapter-uuid-1',
          course_id: 'course-uuid-1',
          mentor_id: 'mentor-uuid-123',
        }],
      });

      // Mock delete
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rowCount: 1,
      });

      await chapterController.deleteChapter(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'Chapter deleted successfully',
      });
    });

    it('should reject delete if chapter not found', async () => {
      mockRequest.params = { id: 'non-existent-chapter' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await chapterController.deleteChapter(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Chapter not found',
      });
    });

    it('should reject delete if not course owner', async () => {
      mockRequest.params = { id: 'chapter-uuid-1' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [{
          id: 'chapter-uuid-1',
          course_id: 'course-uuid-1',
          mentor_id: 'different-mentor-uuid',
        }],
      });

      await chapterController.deleteChapter(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'You are not authorized to delete this chapter',
      });
    });
  });

  describe('getCourseChapters', () => {
    it('should return all chapters for a course', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };

      const mockChapters = [
        {
          id: 'chapter-uuid-1',
          course_id: 'course-uuid-1',
          title: 'Chapter 1',
          content: 'Content 1',
          sequence_order: 1,
          created_at: new Date(),
        },
        {
          id: 'chapter-uuid-2',
          course_id: 'course-uuid-1',
          title: 'Chapter 2',
          content: 'Content 2',
          sequence_order: 2,
          created_at: new Date(),
        },
      ];

      (pool.query as jest.Mock).mockResolvedValue({
        rows: mockChapters,
      });

      await chapterController.getCourseChapters(mockRequest as Request, mockResponse as Response);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY sequence_order ASC'),
        ['course-uuid-1']
      );
      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { chapters: mockChapters },
      });
    });

    it('should return empty array if no chapters', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await chapterController.getCourseChapters(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { chapters: [] },
      });
    });
  });

  describe('getChapterById', () => {
    it('should return chapter details', async () => {
      mockRequest.params = { id: 'chapter-uuid-1' };

      const mockChapter = {
        id: 'chapter-uuid-1',
        course_id: 'course-uuid-1',
        title: 'Chapter 1',
        content: 'Content 1',
        sequence_order: 1,
        created_at: new Date(),
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [mockChapter],
      });

      await chapterController.getChapterById(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { chapter: mockChapter },
      });
    });

    it('should return 404 if chapter not found', async () => {
      mockRequest.params = { id: 'non-existent-chapter' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await chapterController.getChapterById(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Chapter not found',
      });
    });
  });
});
