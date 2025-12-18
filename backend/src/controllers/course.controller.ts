import { Request, Response } from 'express';
import pool from '../config/database';

/**
 * Create a new course (Mentor only)
 */
export const createCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description } = req.body;
    const mentorId = req.user?.id;

    // Validate title
    if (!title || title.trim() === '') {
      res.status(400).json({
        success: false,
        message: 'Title is required',
      });
      return;
    }

    // Insert course into database
    const result = await pool.query(
      `INSERT INTO courses (title, description, mentor_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [title.trim(), description || null, mentorId]
    );

    const course = result.rows[0];

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: { course },
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create course',
    });
  }
};

/**
 * Update a course (Mentor only - own courses)
 */
export const updateCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;
    const mentorId = req.user?.id;

    // Validate at least one field is provided
    if (!title && !description) {
      res.status(400).json({
        success: false,
        message: 'At least one field (title or description) is required',
      });
      return;
    }

    // Check if course exists and verify ownership
    const courseCheck = await pool.query(
      'SELECT mentor_id FROM courses WHERE id = $1',
      [id]
    );

    if (courseCheck.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Course not found',
      });
      return;
    }

    if (courseCheck.rows[0].mentor_id !== mentorId) {
      res.status(403).json({
        success: false,
        message: 'You are not authorized to update this course',
      });
      return;
    }

    // Build dynamic update query
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (title) {
      updates.push(`title = $${paramCount}`);
      values.push(title.trim());
      paramCount++;
    }

    if (description !== undefined) {
      updates.push(`description = $${paramCount}`);
      values.push(description);
      paramCount++;
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const result = await pool.query(
      `UPDATE courses 
       SET ${updates.join(', ')}
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    const course = result.rows[0];

    res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      data: { course },
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update course',
    });
  }
};

/**
 * Delete a course (Mentor only - own courses)
 */
export const deleteCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const mentorId = req.user?.id;

    // Check if course exists and verify ownership
    const courseCheck = await pool.query(
      'SELECT mentor_id FROM courses WHERE id = $1',
      [id]
    );

    if (courseCheck.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Course not found',
      });
      return;
    }

    if (courseCheck.rows[0].mentor_id !== mentorId) {
      res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this course',
      });
      return;
    }

    // Delete course (cascade will handle related records)
    await pool.query('DELETE FROM courses WHERE id = $1', [id]);

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully',
    });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete course',
    });
  }
};

/**
 * Get all courses for the authenticated mentor
 */
export const getMentorCourses = async (req: Request, res: Response): Promise<void> => {
  try {
    const mentorId = req.user?.id;

    const result = await pool.query(
      'SELECT * FROM courses WHERE mentor_id = $1 ORDER BY created_at DESC',
      [mentorId]
    );

    res.status(200).json({
      success: true,
      data: { courses: result.rows },
    });
  } catch (error) {
    console.error('Get mentor courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch courses',
    });
  }
};

/**
 * Get course by ID with mentor information
 */
export const getCourseById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT c.*, 
              u.full_name as mentor_name, 
              u.email as mentor_email
       FROM courses c
       JOIN users u ON c.mentor_id = u.id
       WHERE c.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Course not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { course: result.rows[0] },
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch course',
    });
  }
};
