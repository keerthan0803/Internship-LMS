import { Request, Response } from 'express';
import pool from '../config/database';

/**
 * Assign a course to a student
 * Mentors can only assign their own courses
 * Admins can assign any course
 */
export const assignCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const { student_id, course_id } = req.body;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // Validate required fields
    if (!student_id || !course_id) {
      res.status(400).json({
        success: false,
        message: 'Student ID and Course ID are required',
      });
      return;
    }

    // Check if course exists and get mentor info
    const courseCheck = await pool.query(
      'SELECT mentor_id FROM courses WHERE id = $1',
      [course_id]
    );

    if (courseCheck.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Course not found',
      });
      return;
    }

    // If mentor, verify they own the course
    if (userRole === 'mentor' && courseCheck.rows[0].mentor_id !== userId) {
      res.status(403).json({
        success: false,
        message: 'You can only assign your own courses',
      });
      return;
    }

    // Create assignment
    const result = await pool.query(
      `INSERT INTO assignments (student_id, course_id)
       VALUES ($1, $2)
       RETURNING *`,
      [student_id, course_id]
    );

    const assignment = result.rows[0];

    res.status(201).json({
      success: true,
      message: 'Course assigned successfully',
      data: { assignment },
    });
  } catch (error: any) {
    console.error('Assign course error:', error);
    
    // Handle duplicate assignment error
    if (error.code === '23505') {
      res.status(409).json({
        success: false,
        message: 'Student is already assigned to this course',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to assign course',
    });
  }
};

/**
 * Remove a course assignment
 * Mentors can only remove assignments for their courses
 * Admins can remove any assignment
 */
export const removeAssignment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // Check if assignment exists and get course mentor
    const assignmentCheck = await pool.query(
      `SELECT a.id, a.student_id, a.course_id, c.mentor_id
       FROM assignments a
       JOIN courses c ON a.course_id = c.id
       WHERE a.id = $1`,
      [id]
    );

    if (assignmentCheck.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Assignment not found',
      });
      return;
    }

    // If mentor, verify they own the course
    if (userRole === 'mentor' && assignmentCheck.rows[0].mentor_id !== userId) {
      res.status(403).json({
        success: false,
        message: 'You can only remove assignments for your own courses',
      });
      return;
    }

    // Delete assignment
    await pool.query('DELETE FROM assignments WHERE id = $1', [id]);

    res.status(200).json({
      success: true,
      message: 'Assignment removed successfully',
    });
  } catch (error) {
    console.error('Remove assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove assignment',
    });
  }
};

/**
 * Get all assignments for a specific course
 * Mentors can only view assignments for their courses
 * Admins can view any course assignments
 */
export const getCourseAssignments = async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // Check if course exists and get mentor info
    const courseCheck = await pool.query(
      'SELECT mentor_id FROM courses WHERE id = $1',
      [courseId]
    );

    if (courseCheck.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Course not found',
      });
      return;
    }

    // If mentor, verify they own the course
    if (userRole === 'mentor' && courseCheck.rows[0].mentor_id !== userId) {
      res.status(403).json({
        success: false,
        message: 'You can only view assignments for your own courses',
      });
      return;
    }

    // Get assignments with student details
    const result = await pool.query(
      `SELECT a.id, a.student_id, a.assigned_at,
              u.full_name as student_name, u.email as student_email
       FROM assignments a
       JOIN users u ON a.student_id = u.id
       WHERE a.course_id = $1
       ORDER BY a.assigned_at DESC`,
      [courseId]
    );

    res.status(200).json({
      success: true,
      data: { assignments: result.rows },
    });
  } catch (error) {
    console.error('Get course assignments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch assignments',
    });
  }
};

/**
 * Get all courses assigned to the authenticated student
 * Students can only view their own assignments
 */
export const getMyAssignments = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = req.user?.id;

    // Get assignments with course details
    const result = await pool.query(
      `SELECT a.id, a.course_id, a.assigned_at,
              c.title as course_title, c.description as course_description,
              u.full_name as mentor_name
       FROM assignments a
       JOIN courses c ON a.course_id = c.id
       JOIN users u ON c.mentor_id = u.id
       WHERE a.student_id = $1
       ORDER BY a.assigned_at DESC`,
      [studentId]
    );

    res.status(200).json({
      success: true,
      data: { assignments: result.rows },
    });
  } catch (error) {
    console.error('Get my assignments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch assignments',
    });
  }
};
