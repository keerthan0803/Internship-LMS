export type UserRole = 'student' | 'mentor' | 'admin';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isApproved: boolean;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  mentorId: string;
  mentorName?: string;
  duration?: string;
  createdAt: string;
}

export interface Chapter {
  id: string;
  courseId: string;
  title: string;
  content: string;
  sequenceOrder: number;
  sequence_number?: number; // Backend alias
  completed?: boolean;
  completedAt?: string;
}

export interface Assignment {
  id: string;
  studentId: string;
  courseId: string;
  course_id?: string; // Backend alias
  courseTitle?: string;
  course_title?: string; // Backend alias
  course_description?: string;
  mentorName?: string;
  mentor_name?: string; // Backend alias
  studentName?: string;
  assignedAt: string;
  assigned_at?: string; // Backend alias
}

export interface Progress {
  id: string;
  studentId: string;
  chapterId: string;
  completed: boolean;
  completedAt: string;
}

export interface CourseProgress {
  courseId?: string;
  totalChapters: number;
  completedChapters: number;
  completionPercentage: number;
  overallProgress?: number;
  completed_chapters?: Array<{ chapter_id: string; completed_at: string }>;
  chapters: Chapter[];
}

export interface Certificate {
  id: string;
  studentId: string;
  courseId: string;
  courseTitle: string;
  issuedAt: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: User;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
}
