import { Request, Response } from 'express';
import pool from '../config/database';
import { UserRole } from '../types';

/**
 * Approve a mentor registration
 * PUT /api/admin/mentors/:id/approve
 */
export const approveMentor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const query = `
      UPDATE users
      SET is_approved = true
      WHERE id = $1 AND role = 'mentor'
      RETURNING id, email, full_name, role, is_approved
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Mentor not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Mentor approved successfully',
      data: { user: result.rows[0] },
    });
  } catch (error) {
    console.error('Approve mentor error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Reject a mentor registration (deletes the user)
 * PUT /api/admin/mentors/:id/reject
 */
export const rejectMentor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Delete the mentor who hasn't been approved yet
    const query = `
      DELETE FROM users
      WHERE id = $1 AND role = 'mentor' AND is_approved = false
      RETURNING id
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Mentor not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Mentor registration rejected and user deleted',
    });
  } catch (error) {
    console.error('Reject mentor error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Get all users with optional filters
 * GET /api/admin/users?role=mentor&approved=false
 */
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const { role, approved } = req.query;

    let query = `
      SELECT id, email, full_name, role, is_approved, created_at
      FROM users
      WHERE 1=1
    `;
    const queryParams: any[] = [];
    let paramIndex = 1;

    // Filter by role
    if (role && typeof role === 'string') {
      query += ` AND role = $${paramIndex}`;
      queryParams.push(role);
      paramIndex++;
    }

    // Filter by approval status
    if (approved !== undefined && typeof approved === 'string') {
      const isApproved = approved === 'true';
      query += ` AND is_approved = $${paramIndex}`;
      queryParams.push(isApproved);
      paramIndex++;
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, queryParams);

    return res.status(200).json({
      success: true,
      data: { users: result.rows },
    });
  } catch (error) {
    console.error('Get all users error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Update a user's role
 * PUT /api/admin/users/:id/role
 */
export const updateUserRole = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    // Validation
    if (!role) {
      return res.status(400).json({
        success: false,
        message: 'Role is required',
      });
    }

    const validRoles: UserRole[] = ['student', 'mentor', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be student, mentor, or admin',
      });
    }

    // Update user role
    // If changing to mentor, set is_approved to true by default (admin is explicitly assigning the role)
    const query = `
      UPDATE users
      SET role = $1, is_approved = CASE WHEN $1 = 'mentor' THEN true ELSE is_approved END
      WHERE id = $2
      RETURNING id, email, full_name, role, is_approved
    `;

    const result = await pool.query(query, [role, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      data: { user: result.rows[0] },
    });
  } catch (error) {
    console.error('Update user role error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Delete a user
 * DELETE /api/admin/users/:id
 */
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const adminId = req.user!.id;

    // Prevent admin from deleting themselves
    if (id === adminId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account',
      });
    }

    // Delete user (CASCADE will handle related records)
    const query = `
      DELETE FROM users
      WHERE id = $1
      RETURNING id
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};
