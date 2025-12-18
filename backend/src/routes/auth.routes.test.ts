import request from 'supertest';
import app from '../server';
import pool from '../config/database';
import bcrypt from 'bcryptjs';

// Skip integration tests for now - they require database setup
describe.skip('Auth Routes', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new student successfully', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'newstudent@test.com',
          password: 'Student@123',
          full_name: 'New Test Student'
        });

      expect(response.status).toBe(201);
      expect(response.body.status).toBe('success');
      expect(response.body.data.user.email).toBe('newstudent@test.com');
      expect(response.body.data.user.role).toBe('student');
      expect(response.body.data.token).toBeDefined();
    });

    it('should return 400 for duplicate email', async () => {
      // First registration
      await request(app)
        .post('/api/auth/register')
        .send({
          email: 'duplicate@test.com',
          password: 'Student@123',
          full_name: 'First Student'
        });

      // Second registration with same email
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'duplicate@test.com',
          password: 'Student@123',
          full_name: 'Second Student'
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('already registered');
    });

    it('should return 400 for invalid email format', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'not-an-email',
          password: 'Student@123',
          full_name: 'Test Student'
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('Invalid email');
    });

    it('should return 400 for weak password', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'student@test.com',
          password: 'weak',
          full_name: 'Test Student'
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('Password must be');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeAll(async () => {
      // Create test users
      const studentPassword = await bcrypt.hash('Student@123', 10);
      const mentorPassword = await bcrypt.hash('Mentor@123', 10);

      await pool.query(
        `INSERT INTO users (email, password_hash, role, full_name, is_approved)
         VALUES 
         ('teststudent@test.com', $1, 'student', 'Test Student', false),
         ('testmentor@test.com', $2, 'mentor', 'Test Mentor', true),
         ('unapprovedmentor@test.com', $2, 'mentor', 'Unapproved Mentor', false)
         ON CONFLICT (email) DO NOTHING`,
        [studentPassword, mentorPassword]
      );
    });

    it('should login student successfully', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'teststudent@test.com',
          password: 'Student@123'
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.user.role).toBe('student');
      expect(response.body.data.token).toBeDefined();
    });

    it('should login approved mentor successfully', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'testmentor@test.com',
          password: 'Mentor@123'
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.user.role).toBe('mentor');
      expect(response.body.data.token).toBeDefined();
    });

    it('should login admin successfully', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@internshiplms.com',
          password: 'Admin@123'
        });

      expect(response.status).toBe(200);
      expect(response.body.data.user.role).toBe('admin');
    });

    it('should reject unapproved mentor login', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'unapprovedmentor@test.com',
          password: 'Mentor@123'
        });

      expect(response.status).toBe(403);
      expect(response.body.message).toContain('pending approval');
    });

    it('should return 401 for wrong password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'teststudent@test.com',
          password: 'WrongPassword@123'
        });

      expect(response.status).toBe(401);
      expect(response.body.message).toContain('Invalid');
    });

    it('should return 401 for non-existent user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'Password@123'
        });

      expect(response.status).toBe(401);
      expect(response.body.message).toContain('Invalid');
    });
  });

  // Cleanup after tests
  afterAll(async () => {
    await pool.query(`DELETE FROM users WHERE email LIKE '%test.com'`);
    await pool.end();
  });
});
