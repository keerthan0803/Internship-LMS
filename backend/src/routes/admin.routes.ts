import express from 'express';
import * as adminController from '../controllers/admin.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { adminOnly } from '../middleware/rbac.middleware';

const router = express.Router();

/**
 * @route   PUT /api/admin/mentors/:id/approve
 * @desc    Approve a mentor registration
 * @access  Admin only
 */
router.put('/mentors/:id/approve', authenticateToken, adminOnly, adminController.approveMentor);

/**
 * @route   PUT /api/admin/mentors/:id/reject
 * @desc    Reject a mentor registration
 * @access  Admin only
 */
router.put('/mentors/:id/reject', authenticateToken, adminOnly, adminController.rejectMentor);

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with optional filters
 * @access  Admin only
 */
router.get('/users', authenticateToken, adminOnly, adminController.getAllUsers);

/**
 * @route   PUT /api/admin/users/:id/role
 * @desc    Update a user's role
 * @access  Admin only
 */
router.put('/users/:id/role', authenticateToken, adminOnly, adminController.updateUserRole);

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Delete a user
 * @access  Admin only
 */
router.delete('/users/:id', authenticateToken, adminOnly, adminController.deleteUser);

export default router;
