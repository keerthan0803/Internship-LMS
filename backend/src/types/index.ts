// Type definitions for the application

export type UserRole = 'student' | 'mentor' | 'admin';

export interface User {
  id: string;
  email: string;
  password_hash: string;
  role: UserRole;
  full_name: string;
  is_approved: boolean;
  created_at: Date;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  mentor_id: string;
  created_at: Date;
}

export interface Chapter {
  id: string;
  course_id: string;
  title: string;
  content: string;
  sequence_order: number;
  created_at: Date;
}

export interface Assignment {
  id: string;
  student_id: string;
  course_id: string;
  assigned_at: Date;
}

export interface Progress {
  id: string;
  student_id: string;
  chapter_id: string;
  completed: boolean;
  completed_at: Date | null;
}

export interface Certificate {
  id: string;
  student_id: string;
  course_id: string;
  issued_at: Date;
  certificate_url: string;
}

export interface JWTPayload {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
}
