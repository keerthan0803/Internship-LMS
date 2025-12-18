import express from 'express';
import * as assignmentController from '../controllers/assignment.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { authorize, studentOnly } from '../middleware/rbac.middleware';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * @route   POST /api/assignments
 * @desc    Assign a course to a student
 * @access  Mentor (own courses) or Admin
 */
router.post('/', authorize(['mentor', 'admin']), assignmentController.assignCourse);

/**
 * @route   DELETE /api/assignments/:id
 * @desc    Remove a course assignment
 * @access  Mentor (own courses) or Admin
 */
router.delete('/:id', authorize(['mentor', 'admin']), assignmentController.removeAssignment);

/**
 * @route   GET /api/courses/:courseId/assignments
 * @desc    Get all assignments for a course
 * @access  Mentor (own courses) or Admin
 */
router.get('/courses/:courseId/assignments', authorize(['mentor', 'admin']), assignmentController.getCourseAssignments);

/**
 * @route   GET /api/assignments/me
 * @desc    Get all courses assigned to authenticated student
 * @access  Student only
 */
router.get('/me', studentOnly, assignmentController.getMyAssignments);

export default router;
