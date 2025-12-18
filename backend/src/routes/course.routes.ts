import express from 'express';
import * as courseController from '../controllers/course.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { mentorOnly } from '../middleware/rbac.middleware';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * @route   POST /api/courses
 * @desc    Create a new course
 * @access  Mentor only
 */
router.post('/', mentorOnly, courseController.createCourse);

/**
 * @route   PUT /api/courses/:id
 * @desc    Update a course
 * @access  Mentor only (own courses)
 */
router.put('/:id', mentorOnly, courseController.updateCourse);

/**
 * @route   DELETE /api/courses/:id
 * @desc    Delete a course
 * @access  Mentor only (own courses)
 */
router.delete('/:id', mentorOnly, courseController.deleteCourse);

/**
 * @route   GET /api/courses/mentor/me
 * @desc    Get all courses for authenticated mentor
 * @access  Mentor only
 */
router.get('/mentor/me', mentorOnly, courseController.getMentorCourses);

/**
 * @route   GET /api/courses/:id
 * @desc    Get course by ID
 * @access  All authenticated users
 */
router.get('/:id', courseController.getCourseById);

export default router;
