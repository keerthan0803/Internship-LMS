import express from 'express';
import * as chapterController from '../controllers/chapter.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { mentorOnly } from '../middleware/rbac.middleware';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * @route   POST /api/courses/:courseId/chapters
 * @desc    Create a new chapter in a course
 * @access  Mentor only (course owner)
 */
router.post('/courses/:courseId/chapters', mentorOnly, chapterController.createChapter);

/**
 * @route   GET /api/courses/:courseId/chapters
 * @desc    Get all chapters for a course
 * @access  All authenticated users
 */
router.get('/courses/:courseId/chapters', chapterController.getCourseChapters);

/**
 * @route   PUT /api/chapters/:id
 * @desc    Update a chapter
 * @access  Mentor only (course owner)
 */
router.put('/chapters/:id', mentorOnly, chapterController.updateChapter);

/**
 * @route   DELETE /api/chapters/:id
 * @desc    Delete a chapter
 * @access  Mentor only (course owner)
 */
router.delete('/chapters/:id', mentorOnly, chapterController.deleteChapter);

/**
 * @route   GET /api/chapters/:id
 * @desc    Get chapter by ID
 * @access  All authenticated users
 */
router.get('/chapters/:id', chapterController.getChapterById);

export default router;
