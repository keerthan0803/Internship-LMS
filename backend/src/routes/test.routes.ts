import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import { studentOnly, mentorOnly, adminOnly, authorize } from '../middleware/rbac.middleware';

const router = express.Router();

/**
 * @route   GET /api/test/student
 * @desc    Test route - Students only
 * @access  Private (Student only)
 */
router.get('/student', authenticateToken, studentOnly, (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Welcome, Student!',
    data: {
      userId: req.user?.id,
      email: req.user?.email,
      role: req.user?.role
    }
  });
});

/**
 * @route   GET /api/test/mentor
 * @desc    Test route - Mentors only
 * @access  Private (Mentor only)
 */
router.get('/mentor', authenticateToken, mentorOnly, (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Welcome, Mentor!',
    data: {
      userId: req.user?.id,
      email: req.user?.email,
      role: req.user?.role
    }
  });
});

/**
 * @route   GET /api/test/admin
 * @desc    Test route - Admins only
 * @access  Private (Admin only)
 */
router.get('/admin', authenticateToken, adminOnly, (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Welcome, Admin!',
    data: {
      userId: req.user?.id,
      email: req.user?.email,
      role: req.user?.role
    }
  });
});

/**
 * @route   GET /api/test/mentor-or-admin
 * @desc    Test route - Mentors or Admins only
 * @access  Private (Mentor or Admin)
 */
router.get('/mentor-or-admin', authenticateToken, authorize(['mentor', 'admin']), (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Welcome, Mentor or Admin!',
    data: {
      userId: req.user?.id,
      email: req.user?.email,
      role: req.user?.role
    }
  });
});

/**
 * @route   GET /api/test/all-roles
 * @desc    Test route - All authenticated users
 * @access  Private (All roles)
 */
router.get('/all-roles', authenticateToken, authorize(['student', 'mentor', 'admin']), (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Welcome, authenticated user!',
    data: {
      userId: req.user?.id,
      email: req.user?.email,
      role: req.user?.role
    }
  });
});

export default router;

