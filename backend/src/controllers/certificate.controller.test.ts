import { Request, Response } from 'express';
import * as certificateController from './certificate.controller';
import pool from '../config/database';

// Mock the database pool
jest.mock('../config/database', () => ({
  query: jest.fn(),
}));

// Mock PDFKit
jest.mock('pdfkit', () => {
  return jest.fn().mockImplementation(() => ({
    fontSize: jest.fn().mockReturnThis(),
    text: jest.fn().mockReturnThis(),
    moveDown: jest.fn().mockReturnThis(),
    pipe: jest.fn(),
    end: jest.fn(),
    on: jest.fn((event, callback) => {
      if (event === 'finish') {
        setTimeout(callback, 0);
      }
    }),
  }));
});

describe('Certificate Controller', () => {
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
      setHeader: jest.fn(),
      end: jest.fn(),
    };

    jest.clearAllMocks();
  });

  describe('generateCertificate', () => {
    it('should successfully generate certificate when all chapters completed', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };

      // Mock course check and assignment
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{
          course_id: 'course-uuid-1',
          course_title: 'TypeScript Basics',
          total_chapters: 5,
          completed_chapters: 5,
        }],
      });

      // Mock certificate creation
      const mockCertificate = {
        id: 'cert-uuid-1',
        student_id: 'student-uuid-123',
        course_id: 'course-uuid-1',
        issued_at: new Date(),
      };

      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [mockCertificate],
      });

      await certificateController.generateCertificate(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: 'Certificate generated successfully',
        data: { certificate: mockCertificate },
      });
    });

    it('should reject if student not assigned to course', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await certificateController.generateCertificate(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Course not found or you are not assigned to this course',
      });
    });

    it('should reject if not all chapters completed', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [{
          course_id: 'course-uuid-1',
          course_title: 'TypeScript Basics',
          total_chapters: 5,
          completed_chapters: 3,
        }],
      });

      await certificateController.generateCertificate(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'You must complete all chapters before generating a certificate',
        data: {
          total_chapters: 5,
          completed_chapters: 3,
        },
      });
    });

    it('should handle duplicate certificate error', async () => {
      mockRequest.params = { courseId: 'course-uuid-1' };

      // Mock check
      (pool.query as jest.Mock).mockResolvedValueOnce({
        rows: [{
          course_id: 'course-uuid-1',
          course_title: 'TypeScript Basics',
          total_chapters: 5,
          completed_chapters: 5,
        }],
      });

      // Mock duplicate error
      const duplicateError: any = new Error('duplicate key value');
      duplicateError.code = '23505';
      (pool.query as jest.Mock).mockRejectedValueOnce(duplicateError);

      await certificateController.generateCertificate(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(409);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Certificate already exists for this course',
      });
    });
  });

  describe('getMyCertificates', () => {
    it('should return all certificates for the student', async () => {
      const mockCertificates = [
        {
          id: 'cert-uuid-1',
          course_id: 'course-uuid-1',
          course_title: 'TypeScript Basics',
          issued_at: new Date(),
        },
        {
          id: 'cert-uuid-2',
          course_id: 'course-uuid-2',
          course_title: 'Advanced TypeScript',
          issued_at: new Date(),
        },
      ];

      (pool.query as jest.Mock).mockResolvedValue({
        rows: mockCertificates,
      });

      await certificateController.getMyCertificates(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { certificates: mockCertificates },
      });
    });

    it('should return empty array if student has no certificates', async () => {
      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await certificateController.getMyCertificates(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { certificates: [] },
      });
    });
  });

  describe('downloadCertificate', () => {
    it('should generate and download certificate PDF', async () => {
      mockRequest.params = { id: 'cert-uuid-1' };

      const mockCertificate = {
        id: 'cert-uuid-1',
        student_id: 'student-uuid-123',
        course_id: 'course-uuid-1',
        student_name: 'Test Student',
        course_title: 'TypeScript Basics',
        issued_at: new Date('2024-01-15'),
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [mockCertificate],
      });

      await certificateController.downloadCertificate(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.setHeader).toHaveBeenCalledWith('Content-Type', 'application/pdf');
      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'Content-Disposition',
        'attachment; filename=certificate-cert-uuid-1.pdf'
      );
    });

    it('should reject if certificate not found', async () => {
      mockRequest.params = { id: 'non-existent-cert' };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [],
      });

      await certificateController.downloadCertificate(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Certificate not found',
      });
    });

    it('should reject if certificate belongs to another student', async () => {
      mockRequest.params = { id: 'cert-uuid-1' };

      const mockCertificate = {
        id: 'cert-uuid-1',
        student_id: 'another-student-uuid',
        course_id: 'course-uuid-1',
        student_name: 'Another Student',
        course_title: 'TypeScript Basics',
        issued_at: new Date(),
      };

      (pool.query as jest.Mock).mockResolvedValue({
        rows: [mockCertificate],
      });

      await certificateController.downloadCertificate(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: 'Access denied',
      });
    });
  });

  describe('getStudentCertificates', () => {
    it('should return certificates for a specific student as admin', async () => {
      mockRequest.user = {
        id: 'admin-uuid-123',
        email: 'admin@test.com',
        role: 'admin',
        fullName: 'Admin User',
      };
      mockRequest.params = { studentId: 'student-uuid-456' };

      const mockCertificates = [
        {
          id: 'cert-uuid-1',
          course_id: 'course-uuid-1',
          course_title: 'TypeScript Basics',
          issued_at: new Date(),
        },
      ];

      (pool.query as jest.Mock).mockResolvedValue({
        rows: mockCertificates,
      });

      await certificateController.getStudentCertificates(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { certificates: mockCertificates },
      });
    });

    it('should return only mentor-owned course certificates for mentor', async () => {
      mockRequest.user = {
        id: 'mentor-uuid-123',
        email: 'mentor@test.com',
        role: 'mentor',
        fullName: 'Mentor User',
      };
      mockRequest.params = { studentId: 'student-uuid-456' };

      const mockCertificates = [
        {
          id: 'cert-uuid-1',
          course_id: 'course-uuid-1',
          course_title: 'TypeScript Basics',
          issued_at: new Date(),
        },
      ];

      (pool.query as jest.Mock).mockResolvedValue({
        rows: mockCertificates,
      });

      await certificateController.getStudentCertificates(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(200);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        data: { certificates: mockCertificates },
      });
    });
  });
});
