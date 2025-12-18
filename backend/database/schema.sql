-- ============================================
-- INTERNSHIP LMS DATABASE SCHEMA
-- ============================================
-- This schema creates all tables for the LMS
-- with proper relationships and constraints
-- ============================================

-- Enable UUID extension (required for id generation)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLE 1: USERS
-- ============================================
-- Stores all users (students, mentors, admins)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'mentor', 'admin')),
    full_name VARCHAR(255) NOT NULL,
    is_approved BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Index for faster email lookups (used in login)
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- ============================================
-- TABLE 2: COURSES
-- ============================================
-- Courses created by mentors
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    mentor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    
    -- Constraint: Only mentors can create courses
    CONSTRAINT mentor_only_courses CHECK (
        EXISTS (SELECT 1 FROM users WHERE id = mentor_id AND role = 'mentor')
    )
);

-- Index for faster mentor course lookups
CREATE INDEX idx_courses_mentor ON courses(mentor_id);

-- ============================================
-- TABLE 3: CHAPTERS
-- ============================================
-- Chapters within courses (must be completed sequentially)
CREATE TABLE IF NOT EXISTS chapters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    sequence_order INTEGER NOT NULL CHECK (sequence_order > 0),
    created_at TIMESTAMP DEFAULT NOW(),
    
    -- Constraint: No duplicate sequence orders within same course
    UNIQUE(course_id, sequence_order)
);

-- Index for fetching chapters in order
CREATE INDEX idx_chapters_course ON chapters(course_id, sequence_order);

-- ============================================
-- TABLE 4: ASSIGNMENTS
-- ============================================
-- Tracks which students are assigned to which courses
CREATE TABLE IF NOT EXISTS assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP DEFAULT NOW(),
    
    -- Constraint: A student cannot be assigned to same course twice
    UNIQUE(student_id, course_id),
    
    -- Constraint: Only students can be assigned to courses
    CONSTRAINT student_only_assignments CHECK (
        EXISTS (SELECT 1 FROM users WHERE id = student_id AND role = 'student')
    )
);

-- Indexes for faster queries
CREATE INDEX idx_assignments_student ON assignments(student_id);
CREATE INDEX idx_assignments_course ON assignments(course_id);

-- ============================================
-- TABLE 5: PROGRESS
-- ============================================
-- Tracks chapter completion status for students
CREATE TABLE IF NOT EXISTS progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chapter_id UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
    completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP,
    
    -- Constraint: A student cannot complete same chapter twice
    UNIQUE(student_id, chapter_id),
    
    -- Constraint: Only students can have progress
    CONSTRAINT student_only_progress CHECK (
        EXISTS (SELECT 1 FROM users WHERE id = student_id AND role = 'student')
    )
);

-- Indexes for faster progress queries
CREATE INDEX idx_progress_student ON progress(student_id);
CREATE INDEX idx_progress_chapter ON progress(chapter_id);
CREATE INDEX idx_progress_completed ON progress(completed);

-- ============================================
-- TABLE 6: CERTIFICATES
-- ============================================
-- Stores issued certificates (only after 100% completion)
CREATE TABLE IF NOT EXISTS certificates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    issued_at TIMESTAMP DEFAULT NOW(),
    certificate_url VARCHAR(500),
    
    -- Constraint: One certificate per student per course
    UNIQUE(student_id, course_id),
    
    -- Constraint: Only students can have certificates
    CONSTRAINT student_only_certificates CHECK (
        EXISTS (SELECT 1 FROM users WHERE id = student_id AND role = 'student')
    )
);

-- Indexes for faster certificate queries
CREATE INDEX idx_certificates_student ON certificates(student_id);
CREATE INDEX idx_certificates_course ON certificates(course_id);

-- ============================================
-- SEED DATA: Initial Admin User
-- ============================================
-- Password: Admin@123 (hashed with bcrypt)
-- NOTE: Change this password immediately in production!
INSERT INTO users (email, password_hash, role, full_name, is_approved)
VALUES (
    'admin@internshiplms.com',
    '$2a$10$XqP8EZLmLMC3h.yHqJZ5ZuXGZ6L5x0P8N5VvHGqvVKPjQE8gHK8Bm',
    'admin',
    'System Administrator',
    true
) ON CONFLICT (email) DO NOTHING;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these to verify schema was created correctly

-- Check all tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Check users table
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'users'
ORDER BY ordinal_position;

-- Verify admin user was created
SELECT id, email, role, full_name FROM users WHERE role = 'admin';

-- ============================================
-- USEFUL QUERIES FOR DEVELOPMENT
-- ============================================

-- Count users by role
-- SELECT role, COUNT(*) FROM users GROUP BY role;

-- View all courses with mentor info
-- SELECT c.id, c.title, u.full_name as mentor_name 
-- FROM courses c 
-- JOIN users u ON c.mentor_id = u.id;

-- View chapter count per course
-- SELECT c.title, COUNT(ch.id) as chapter_count
-- FROM courses c
-- LEFT JOIN chapters ch ON c.id = ch.course_id
-- GROUP BY c.id, c.title;

-- View student progress summary
-- SELECT 
--     u.full_name,
--     c.title,
--     COUNT(p.id) FILTER (WHERE p.completed = true) as completed_chapters,
--     COUNT(ch.id) as total_chapters,
--     ROUND(COUNT(p.id) FILTER (WHERE p.completed = true)::NUMERIC / COUNT(ch.id) * 100, 2) as progress_percentage
-- FROM users u
-- JOIN assignments a ON u.id = a.student_id
-- JOIN courses c ON a.course_id = c.id
-- JOIN chapters ch ON c.id = ch.course_id
-- LEFT JOIN progress p ON u.id = p.student_id AND ch.id = p.chapter_id
-- WHERE u.role = 'student'
-- GROUP BY u.id, u.full_name, c.id, c.title;

-- ============================================
-- END OF SCHEMA
-- ============================================
