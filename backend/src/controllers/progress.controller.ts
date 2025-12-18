import { Request, Response } from 'express';
import pool from '../config/database';

/**
 * Mark a chapter as complete for the authenticated student
 * POST /api/progress
 */
export const markChapterComplete = async (req: Request, res: Response) => {
  try {
    const studentId = req.user!.id;
    const { chapter_id } = req.body;

    // Validation
    if (!chapter_id) {
      return res.status(400).json({
        success: false,
        message: 'Chapter ID is required',
      });
    }

    // Check if chapter exists and student is assigned to the course
    const checkQuery = `
      SELECT c.id as chapter_id, c.course_id
      FROM chapters c
      JOIN courses co ON c.course_id = co.id
      JOIN assignments a ON a.course_id = co.id
      WHERE c.id = $1 AND a.student_id = $2
    `;

    const checkResult = await pool.query(checkQuery, [chapter_id, studentId]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Chapter not found or you are not assigned to this course',
      });
    }

    // Insert progress record
    const insertQuery = `
      INSERT INTO progress (student_id, chapter_id, completed, completed_at)
      VALUES ($1, $2, true, NOW())
      RETURNING *
    `;

    const result = await pool.query(insertQuery, [studentId, chapter_id]);

    return res.status(201).json({
      success: true,
      message: 'Chapter marked as complete',
      data: { progress: result.rows[0] },
    });
  } catch (error: any) {
    // Handle duplicate completion
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Chapter already marked as complete',
      });
    }

    console.error('Mark chapter complete error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Get progress for a specific course for the authenticated student
 * GET /api/courses/:courseId/progress
 */
export const getCourseProgress = async (req: Request, res: Response) => {
  try {
    const studentId = req.user!.id;
    const { courseId } = req.params;

    // Check if student is assigned to the course
    const assignmentQuery = `
      SELECT student_id FROM assignments
      WHERE student_id = $1 AND course_id = $2
    `;

    const assignmentResult = await pool.query(assignmentQuery, [studentId, courseId]);

    if (assignmentResult.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this course',
      });
    }

    // Get chapters with progress
    const progressQuery = `
      SELECT 
        c.id as chapter_id,
        c.title as chapter_title,
        c.sequence_order,
        CASE WHEN p.completed IS NOT NULL THEN p.completed ELSE false END as completed,
        p.completed_at
      FROM chapters c
      LEFT JOIN progress p ON c.id = p.chapter_id AND p.student_id = $1
      WHERE c.course_id = $2
      ORDER BY c.sequence_order ASC
    `;

    const progressResult = await pool.query(progressQuery, [studentId, courseId]);
    const chapters = progressResult.rows;

    const totalChapters = chapters.length;
    const completedChapters = chapters.filter((ch) => ch.completed === true).length;
    const completionPercentage = totalChapters > 0 
      ? Math.round((completedChapters / totalChapters) * 100)
      : 0;

    return res.status(200).json({
      success: true,
      data: {
        total_chapters: totalChapters,
        completed_chapters: completedChapters,
        completion_percentage: completionPercentage,
        chapters,
      },
    });
  } catch (error) {
    console.error('Get course progress error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Get progress across all assigned courses for the authenticated student
 * GET /api/progress/me
 */
export const getMyProgress = async (req: Request, res: Response) => {
  try {
    const studentId = req.user!.id;

    const query = `
      SELECT 
        co.id as course_id,
        co.title as course_title,
        u.full_name as mentor_name,
        COUNT(DISTINCT c.id) as total_chapters,
        COUNT(DISTINCT CASE WHEN p.completed = true THEN p.chapter_id END) as completed_chapters,
        CASE 
          WHEN COUNT(DISTINCT c.id) > 0 THEN 
            ROUND((COUNT(DISTINCT CASE WHEN p.completed = true THEN p.chapter_id END)::NUMERIC / COUNT(DISTINCT c.id)::NUMERIC) * 100)
          ELSE 0
        END as completion_percentage
      FROM assignments a
      JOIN courses co ON a.course_id = co.id
      JOIN users u ON co.mentor_id = u.id
      LEFT JOIN chapters c ON c.course_id = co.id
      LEFT JOIN progress p ON p.chapter_id = c.id AND p.student_id = $1
      WHERE a.student_id = $1
      GROUP BY co.id, co.title, u.full_name
      ORDER BY co.title ASC
    `;

    const result = await pool.query(query, [studentId]);

    return res.status(200).json({
      success: true,
      data: { courses: result.rows },
    });
  } catch (error) {
    console.error('Get my progress error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};
