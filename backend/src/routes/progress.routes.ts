import express from 'express';
import * as progressController from '../controllers/progress.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { studentOnly } from '../middleware/rbac.middleware';

const router = express.Router();

/**
 * @route   POST /api/progress
 * @desc    Mark a chapter as complete
 * @access  Student only
 */
router.post('/', authenticateToken, studentOnly, progressController.markChapterComplete);

/**
 * @route   GET /api/courses/:courseId/progress
 * @desc    Get progress for a specific course
 * @access  Student only
 */
router.get('/courses/:courseId/progress', authenticateToken, studentOnly, progressController.getCourseProgress);

/**
 * @route   GET /api/progress/me
 * @desc    Get progress across all assigned courses
 * @access  Student only
 */
router.get('/me', authenticateToken, studentOnly, progressController.getMyProgress);

export default router;
