import express from 'express';
import * as certificateController from '../controllers/certificate.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { studentOnly, authorize } from '../middleware/rbac.middleware';

const router = express.Router();

/**
 * @route   POST /api/certificates/:courseId
 * @desc    Generate a certificate for a completed course
 * @access  Student only
 */
router.post('/:courseId', authenticateToken, studentOnly, certificateController.generateCertificate);

/**
 * @route   GET /api/certificates/me
 * @desc    Get all certificates for the authenticated student
 * @access  Student only
 */
router.get('/me', authenticateToken, studentOnly, certificateController.getMyCertificates);

/**
 * @route   GET /api/certificates/:id/download
 * @desc    Download a certificate as PDF
 * @access  Authenticated users (students can download their own, mentors/admins can download any)
 */
router.get('/:id/download', authenticateToken, certificateController.downloadCertificate);

/**
 * @route   GET /api/students/:studentId/certificates
 * @desc    Get certificates for a specific student
 * @access  Mentor/Admin only
 */
router.get('/students/:studentId/certificates', authenticateToken, authorize(['mentor', 'admin']), certificateController.getStudentCertificates);

export default router;
