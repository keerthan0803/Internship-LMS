import { Request, Response } from 'express';
import pool from '../config/database';

/**
 * Create a new chapter within a course (Mentor only)
 */
export const createChapter = async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId } = req.params;
    const { title, content } = req.body;
    const mentorId = req.user?.id;

    // Validate required fields
    if (!title || title.trim() === '' || !content || content.trim() === '') {
      res.status(400).json({
        success: false,
        message: 'Title and content are required',
      });
      return;
    }

    // Check if course exists and verify ownership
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

    if (courseCheck.rows[0].mentor_id !== mentorId) {
      res.status(403).json({
        success: false,
        message: 'You are not authorized to add chapters to this course',
      });
      return;
    }

    // Get next sequence order
    const maxOrderResult = await pool.query(
      'SELECT COALESCE(MAX(sequence_order), 0) as max FROM chapters WHERE course_id = $1',
      [courseId]
    );
    const nextOrder = maxOrderResult.rows[0].max + 1;

    // Create chapter
    const result = await pool.query(
      `INSERT INTO chapters (course_id, title, content, sequence_order)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [courseId, title.trim(), content.trim(), nextOrder]
    );

    const chapter = result.rows[0];

    res.status(201).json({
      success: true,
      message: 'Chapter created successfully',
      data: { chapter },
    });
  } catch (error) {
    console.error('Create chapter error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create chapter',
    });
  }
};

/**
 * Update a chapter (Mentor only - own courses)
 */
export const updateChapter = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, content, sequence_order } = req.body;
    const mentorId = req.user?.id;

    // Validate at least one field is provided
    if (!title && !content && sequence_order === undefined) {
      res.status(400).json({
        success: false,
        message: 'At least one field is required to update',
      });
      return;
    }

    // Check if chapter exists and get course ownership
    const chapterCheck = await pool.query(
      `SELECT c.id, c.course_id, co.mentor_id
       FROM chapters c
       JOIN courses co ON c.course_id = co.id
       WHERE c.id = $1`,
      [id]
    );

    if (chapterCheck.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Chapter not found',
      });
      return;
    }

    if (chapterCheck.rows[0].mentor_id !== mentorId) {
      res.status(403).json({
        success: false,
        message: 'You are not authorized to update this chapter',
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

    if (content) {
      updates.push(`content = $${paramCount}`);
      values.push(content.trim());
      paramCount++;
    }

    if (sequence_order !== undefined) {
      updates.push(`sequence_order = $${paramCount}`);
      values.push(sequence_order);
      paramCount++;
    }

    values.push(id);

    const result = await pool.query(
      `UPDATE chapters 
       SET ${updates.join(', ')}
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    const chapter = result.rows[0];

    res.status(200).json({
      success: true,
      message: 'Chapter updated successfully',
      data: { chapter },
    });
  } catch (error) {
    console.error('Update chapter error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update chapter',
    });
  }
};

/**
 * Delete a chapter (Mentor only - own courses)
 */
export const deleteChapter = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const mentorId = req.user?.id;

    // Check if chapter exists and get course ownership
    const chapterCheck = await pool.query(
      `SELECT c.id, c.course_id, co.mentor_id
       FROM chapters c
       JOIN courses co ON c.course_id = co.id
       WHERE c.id = $1`,
      [id]
    );

    if (chapterCheck.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Chapter not found',
      });
      return;
    }

    if (chapterCheck.rows[0].mentor_id !== mentorId) {
      res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this chapter',
      });
      return;
    }

    // Delete chapter
    await pool.query('DELETE FROM chapters WHERE id = $1', [id]);

    res.status(200).json({
      success: true,
      message: 'Chapter deleted successfully',
    });
  } catch (error) {
    console.error('Delete chapter error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete chapter',
    });
  }
};

/**
 * Get all chapters for a course
 */
export const getCourseChapters = async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId } = req.params;

    const result = await pool.query(
      'SELECT * FROM chapters WHERE course_id = $1 ORDER BY sequence_order ASC',
      [courseId]
    );

    res.status(200).json({
      success: true,
      data: { chapters: result.rows },
    });
  } catch (error) {
    console.error('Get course chapters error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chapters',
    });
  }
};

/**
 * Get chapter by ID
 */
export const getChapterById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'SELECT * FROM chapters WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Chapter not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { chapter: result.rows[0] },
    });
  } catch (error) {
    console.error('Get chapter error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chapter',
    });
  }
};
