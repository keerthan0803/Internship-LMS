import { Request, Response } from 'express';
import PDFDocument from 'pdfkit';
import pool from '../config/database';

/**
 * Generate a certificate for a completed course
 * POST /api/certificates/:courseId
 */
export const generateCertificate = async (req: Request, res: Response) => {
  try {
    const studentId = req.user!.id;
    const { courseId } = req.params;

    // Check if student is assigned to course and get completion status
    const checkQuery = `
      SELECT 
        c.id as course_id,
        c.title as course_title,
        COUNT(DISTINCT ch.id) as total_chapters,
        COUNT(DISTINCT CASE WHEN p.completed = true THEN p.chapter_id END) as completed_chapters
      FROM courses c
      JOIN assignments a ON a.course_id = c.id
      LEFT JOIN chapters ch ON ch.course_id = c.id
      LEFT JOIN progress p ON p.chapter_id = ch.id AND p.student_id = $1
      WHERE c.id = $2 AND a.student_id = $1
      GROUP BY c.id, c.title
    `;

    const checkResult = await pool.query(checkQuery, [studentId, courseId]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or you are not assigned to this course',
      });
    }

    const courseData = checkResult.rows[0];
    const totalChapters = parseInt(courseData.total_chapters);
    const completedChapters = parseInt(courseData.completed_chapters);

    // Check if all chapters are completed
    if (totalChapters === 0 || completedChapters < totalChapters) {
      return res.status(400).json({
        success: false,
        message: 'You must complete all chapters before generating a certificate',
        data: {
          total_chapters: totalChapters,
          completed_chapters: completedChapters,
        },
      });
    }

    // Create certificate record
    const insertQuery = `
      INSERT INTO certificates (student_id, course_id, issued_at)
      VALUES ($1, $2, NOW())
      RETURNING *
    `;

    const result = await pool.query(insertQuery, [studentId, courseId]);

    return res.status(201).json({
      success: true,
      message: 'Certificate generated successfully',
      data: { certificate: result.rows[0] },
    });
  } catch (error: any) {
    // Handle duplicate certificate error
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Certificate already exists for this course',
      });
    }

    console.error('Generate certificate error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Get all certificates for the authenticated student
 * GET /api/certificates/me
 */
export const getMyCertificates = async (req: Request, res: Response) => {
  try {
    const studentId = req.user!.id;

    const query = `
      SELECT 
        cert.id,
        cert.course_id,
        c.title as course_title,
        cert.issued_at
      FROM certificates cert
      JOIN courses c ON cert.course_id = c.id
      WHERE cert.student_id = $1
      ORDER BY cert.issued_at DESC
    `;

    const result = await pool.query(query, [studentId]);

    return res.status(200).json({
      success: true,
      data: { certificates: result.rows },
    });
  } catch (error) {
    console.error('Get my certificates error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Download a certificate as PDF
 * GET /api/certificates/:id/download
 */
export const downloadCertificate = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const userRole = req.user!.role;

    // Get certificate details
    const query = `
      SELECT 
        cert.id,
        cert.student_id,
        cert.course_id,
        u.full_name as student_name,
        c.title as course_title,
        cert.issued_at
      FROM certificates cert
      JOIN users u ON cert.student_id = u.id
      JOIN courses c ON cert.course_id = c.id
      WHERE cert.id = $1
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }

    const certificate = result.rows[0];

    // Authorization: students can only download their own certificates
    // Mentors and admins can download any certificate (for verification)
    if (userRole === 'student' && certificate.student_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    // Generate PDF
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape' });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=certificate-${id}.pdf`);

    // Pipe PDF to response
    doc.pipe(res);

    // Certificate design
    doc.fontSize(40).text('Certificate of Completion', { align: 'center' });
    doc.moveDown(2);

    doc.fontSize(20).text('This certifies that', { align: 'center' });
    doc.moveDown(1);

    doc.fontSize(30).text(certificate.student_name, { align: 'center', underline: true });
    doc.moveDown(1);

    doc.fontSize(20).text('has successfully completed the course', { align: 'center' });
    doc.moveDown(1);

    doc.fontSize(25).text(certificate.course_title, { align: 'center', underline: true });
    doc.moveDown(2);

    const issueDate = new Date(certificate.issued_at).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    doc.fontSize(16).text(`Issued on: ${issueDate}`, { align: 'center' });
    doc.moveDown(1);

    doc.fontSize(12).text(`Certificate ID: ${certificate.id}`, { align: 'center' });

    // Finalize PDF
    doc.end();
  } catch (error) {
    console.error('Download certificate error:', error);
    
    // Check if headers already sent
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }
};

/**
 * Get certificates for a specific student (Mentor/Admin only)
 * GET /api/students/:studentId/certificates
 */
export const getStudentCertificates = async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;
    const userId = req.user!.id;
    const userRole = req.user!.role;

    let query: string;
    let queryParams: any[];

    if (userRole === 'admin') {
      // Admins can see all certificates for any student
      query = `
        SELECT 
          cert.id,
          cert.course_id,
          c.title as course_title,
          cert.issued_at
        FROM certificates cert
        JOIN courses c ON cert.course_id = c.id
        WHERE cert.student_id = $1
        ORDER BY cert.issued_at DESC
      `;
      queryParams = [studentId];
    } else {
      // Mentors can only see certificates for their own courses
      query = `
        SELECT 
          cert.id,
          cert.course_id,
          c.title as course_title,
          cert.issued_at
        FROM certificates cert
        JOIN courses c ON cert.course_id = c.id
        WHERE cert.student_id = $1 AND c.mentor_id = $2
        ORDER BY cert.issued_at DESC
      `;
      queryParams = [studentId, userId];
    }

    const result = await pool.query(query, queryParams);

    return res.status(200).json({
      success: true,
      data: { certificates: result.rows },
    });
  } catch (error) {
    console.error('Get student certificates error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};
