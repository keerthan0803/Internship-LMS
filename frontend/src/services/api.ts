import axios from 'axios';
import type { AuthResponse, ApiResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data: { email: string; password: string; fullName?: string; full_name?: string; role: string }) =>
    api.post<AuthResponse>('/auth/register', data),
  
  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', data),
};

// Course endpoints
export const courseAPI = {
  getMyCourses: () => api.get<ApiResponse>('/courses/mentor/me'),
  
  getAllCourses: () => api.get<ApiResponse>('/courses'),
  
  getAll: () => api.get<ApiResponse>('/courses'), // Alias for getAllCourses
  
  getCourseById: (id: string) => api.get<ApiResponse>(`/courses/${id}`),
  
  createCourse: (data: { title: string; description?: string }) =>
    api.post<ApiResponse>('/courses', data),
  
  create: (data: { title: string; description?: string }) =>
    api.post<ApiResponse>('/courses', data), // Alias for createCourse
  
  updateCourse: (id: string, data: { title?: string; description?: string }) =>
    api.put<ApiResponse>(`/courses/${id}`, data),
  
  deleteCourse: (id: string) => api.delete<ApiResponse>(`/courses/${id}`),
  
  delete: (id: string) => api.delete<ApiResponse>(`/courses/${id}`), // Alias for deleteCourse
};

// Chapter endpoints
export const chapterAPI = {
  getCourseChapters: (courseId: string) =>
    api.get<ApiResponse>(`/courses/${courseId}/chapters`),
  
  getChapterById: (id: string) => api.get<ApiResponse>(`/chapters/${id}`),
  
  createChapter: (data: { courseId: string; title: string; content: string; sequenceOrder?: number }) =>
    api.post<ApiResponse>('/chapters', data),
  
  updateChapter: (id: string, data: { title?: string; content?: string; sequenceOrder?: number }) =>
    api.put<ApiResponse>(`/chapters/${id}`, data),
  
  deleteChapter: (id: string) => api.delete<ApiResponse>(`/chapters/${id}`),
};

// Assignment endpoints
export const assignmentAPI = {
  assignCourse: (data: { studentId: string; courseId: string }) =>
    api.post<ApiResponse>('/assignments', data),
  
  removeAssignment: (id: string) => api.delete<ApiResponse>(`/assignments/${id}`),
  
  getCourseAssignments: (courseId: string) =>
    api.get<ApiResponse>(`/courses/${courseId}/assignments`),
  
  getMyAssignments: () => api.get<ApiResponse>('/assignments/me'),
};

// Progress endpoints
export const progressAPI = {
  markChapterComplete: (data: { chapterId: string }) =>
    api.post<ApiResponse>('/progress', data),
  
  getCourseProgress: (courseId: string) =>
    api.get<ApiResponse>(`/courses/${courseId}/progress`),
  
  getMyProgress: () => api.get<ApiResponse>('/progress/me'),
  
  getMyCourses: () => api.get<ApiResponse>('/progress/me'), // Alias for enrolled courses
  
  enroll: (courseId: string) =>
    api.post<ApiResponse>('/assignments', { courseId }),
  
  getStudentProgress: (studentId: string, courseId: string) =>
    api.get<ApiResponse>(`/students/${studentId}/progress/${courseId}`),
};

// Certificate endpoints
export const certificateAPI = {
  generateCertificate: (courseId: string) =>
    api.post<ApiResponse>(`/certificates/${courseId}`),
  
  getMyCertificates: () => api.get<ApiResponse>('/certificates/me'),
  
  downloadCertificate: (id: string) =>
    api.get(`/certificates/${id}/download`, { responseType: 'blob' }),
  
  getStudentCertificates: (studentId: string) =>
    api.get<ApiResponse>(`/students/${studentId}/certificates`),
};

// Admin endpoints
export const adminAPI = {
  approveMentor: (id: string) =>
    api.put<ApiResponse>(`/admin/mentors/${id}/approve`),
  
  rejectMentor: (id: string) =>
    api.put<ApiResponse>(`/admin/mentors/${id}/reject`),
  
  getPendingMentors: () =>
    api.get<ApiResponse>('/admin/users', { params: { role: 'mentor', approved: 'false' } }),
  
  getAllUsers: (params?: { role?: string; approved?: string }) =>
    api.get<ApiResponse>('/admin/users', { params }),
  
  updateUserRole: (id: string, data: { role: string }) =>
    api.put<ApiResponse>(`/admin/users/${id}/role`, data),
  
  deleteUser: (id: string) => api.delete<ApiResponse>(`/admin/users/${id}`),
};

export default api;
