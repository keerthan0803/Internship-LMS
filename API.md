# API Documentation

Complete API reference for the Internship Learning Management System.

**Base URL**: `http://localhost:5000/api`

## Table of Contents
- [Authentication](#authentication)
- [Courses](#courses)
- [Chapters](#chapters)
- [Assignments](#assignments)
- [Progress](#progress)
- [Certificates](#certificates)
- [Admin](#admin)

## Response Format

All API responses follow this structure:

```json
{
  "success": true,
  "message": "Success message",
  "data": { /* response data */ }
}
```

Error responses:
```json
{
  "success": false,
  "message": "Error message"
}
```

## Authentication

### Register User

Create a new user account.

**Endpoint**: `POST /auth/register`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "role": "student" // "student", "mentor", or "admin"
}
```

**Response** (201):
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "email": "user@example.com",
      "fullName": "John Doe",
      "role": "student",
      "isApproved": true,
      "createdAt": "2025-12-18T00:00:00.000Z"
    }
  }
}
```

**Notes**:
- Students are auto-approved
- Mentors require admin approval (isApproved: false)
- Admin users can only be created by existing admins

---

### Login

Authenticate and receive JWT token.

**Endpoint**: `POST /auth/login`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response** (200):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "email": "user@example.com",
      "fullName": "John Doe",
      "role": "student",
      "isApproved": true
    }
  }
}
```

**Error Responses**:
- 401: Invalid credentials
- 403: Mentor account not approved

---

## Courses

### Get All Courses

Retrieve all available courses.

**Endpoint**: `GET /courses`

**Authentication**: Required

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "course-uuid",
      "title": "Introduction to Web Development",
      "description": "Learn HTML, CSS, and JavaScript",
      "mentorId": "mentor-uuid",
      "duration": "6 weeks",
      "createdAt": "2025-12-18T00:00:00.000Z",
      "updatedAt": "2025-12-18T00:00:00.000Z"
    }
  ]
}
```

---

### Get My Courses

Get courses created by the authenticated mentor.

**Endpoint**: `GET /courses/my-courses`

**Authentication**: Required (Mentor only)

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "course-uuid",
      "title": "Advanced JavaScript",
      "description": "Deep dive into JS concepts",
      "mentorId": "current-mentor-uuid",
      "duration": "8 weeks",
      "createdAt": "2025-12-18T00:00:00.000Z"
    }
  ]
}
```

---

### Get Course by ID

Retrieve detailed information about a specific course.

**Endpoint**: `GET /courses/:id`

**Authentication**: Required

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "course-uuid",
    "title": "Introduction to Web Development",
    "description": "Learn HTML, CSS, and JavaScript",
    "mentorId": "mentor-uuid",
    "duration": "6 weeks",
    "createdAt": "2025-12-18T00:00:00.000Z",
    "updatedAt": "2025-12-18T00:00:00.000Z"
  }
}
```

**Error Responses**:
- 404: Course not found

---

### Create Course

Create a new course (Mentor only).

**Endpoint**: `POST /courses`

**Authentication**: Required (Mentor only)

**Request Body**:
```json
{
  "title": "React Fundamentals",
  "description": "Learn React from scratch",
  "duration": "4 weeks"
}
```

**Response** (201):
```json
{
  "success": true,
  "message": "Course created successfully",
  "data": {
    "id": "new-course-uuid",
    "title": "React Fundamentals",
    "description": "Learn React from scratch",
    "mentorId": "current-mentor-uuid",
    "duration": "4 weeks",
    "createdAt": "2025-12-18T00:00:00.000Z"
  }
}
```

---

### Update Course

Update an existing course (Mentor only, own courses).

**Endpoint**: `PUT /courses/:id`

**Authentication**: Required (Mentor only)

**Request Body**:
```json
{
  "title": "React Fundamentals - Updated",
  "description": "Learn React from scratch with hooks",
  "duration": "5 weeks"
}
```

**Response** (200):
```json
{
  "success": true,
  "message": "Course updated successfully",
  "data": {
    "id": "course-uuid",
    "title": "React Fundamentals - Updated",
    "description": "Learn React from scratch with hooks",
    "mentorId": "mentor-uuid",
    "duration": "5 weeks",
    "updatedAt": "2025-12-18T00:00:00.000Z"
  }
}
```

**Error Responses**:
- 403: Not authorized to update this course
- 404: Course not found

---

### Delete Course

Delete a course (Mentor only, own courses).

**Endpoint**: `DELETE /courses/:id`

**Authentication**: Required (Mentor only)

**Response** (200):
```json
{
  "success": true,
  "message": "Course deleted successfully"
}
```

**Error Responses**:
- 403: Not authorized to delete this course
- 404: Course not found

---

## Chapters

### Get Course Chapters

Retrieve all chapters for a specific course.

**Endpoint**: `GET /chapters/course/:courseId`

**Authentication**: Required

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "chapter-uuid",
      "courseId": "course-uuid",
      "title": "Introduction to HTML",
      "content": "HTML is the standard markup language...",
      "order": 1,
      "createdAt": "2025-12-18T00:00:00.000Z"
    }
  ]
}
```

---

### Create Chapter

Add a new chapter to a course (Mentor only).

**Endpoint**: `POST /chapters`

**Authentication**: Required (Mentor only)

**Request Body**:
```json
{
  "courseId": "course-uuid",
  "title": "CSS Basics",
  "content": "CSS is used for styling web pages...",
  "order": 2
}
```

**Response** (201):
```json
{
  "success": true,
  "message": "Chapter created successfully",
  "data": {
    "id": "chapter-uuid",
    "courseId": "course-uuid",
    "title": "CSS Basics",
    "content": "CSS is used for styling web pages...",
    "order": 2,
    "createdAt": "2025-12-18T00:00:00.000Z"
  }
}
```

---

### Update Chapter

Update an existing chapter (Mentor only).

**Endpoint**: `PUT /chapters/:id`

**Authentication**: Required (Mentor only)

**Request Body**:
```json
{
  "title": "Advanced CSS",
  "content": "Learn flexbox, grid, and animations...",
  "order": 2
}
```

**Response** (200):
```json
{
  "success": true,
  "message": "Chapter updated successfully"
}
```

---

### Delete Chapter

Delete a chapter (Mentor only).

**Endpoint**: `DELETE /chapters/:id`

**Authentication**: Required (Mentor only)

**Response** (200):
```json
{
  "success": true,
  "message": "Chapter deleted successfully"
}
```

---

## Assignments

### Get Chapter Assignments

Retrieve all assignments for a specific chapter.

**Endpoint**: `GET /assignments/chapter/:chapterId`

**Authentication**: Required

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "assignment-uuid",
      "chapterId": "chapter-uuid",
      "title": "Build a Landing Page",
      "description": "Create a responsive landing page using HTML and CSS",
      "dueDate": "2025-12-25T23:59:59.000Z",
      "createdAt": "2025-12-18T00:00:00.000Z"
    }
  ]
}
```

---

### Create Assignment

Create a new assignment for a chapter (Mentor only).

**Endpoint**: `POST /assignments`

**Authentication**: Required (Mentor only)

**Request Body**:
```json
{
  "chapterId": "chapter-uuid",
  "title": "Build a Portfolio",
  "description": "Create your personal portfolio website",
  "dueDate": "2025-12-31T23:59:59.000Z"
}
```

**Response** (201):
```json
{
  "success": true,
  "message": "Assignment created successfully",
  "data": {
    "id": "assignment-uuid",
    "chapterId": "chapter-uuid",
    "title": "Build a Portfolio",
    "description": "Create your personal portfolio website",
    "dueDate": "2025-12-31T23:59:59.000Z",
    "createdAt": "2025-12-18T00:00:00.000Z"
  }
}
```

---

### Submit Assignment

Submit a solution for an assignment (Student only).

**Endpoint**: `POST /assignments/:id/submit`

**Authentication**: Required (Student only)

**Request Body**:
```json
{
  "submissionUrl": "https://github.com/username/portfolio"
}
```

**Response** (200):
```json
{
  "success": true,
  "message": "Assignment submitted successfully",
  "data": {
    "id": "submission-uuid",
    "assignmentId": "assignment-uuid",
    "studentId": "student-uuid",
    "submissionUrl": "https://github.com/username/portfolio",
    "status": "submitted",
    "submittedAt": "2025-12-20T10:30:00.000Z"
  }
}
```

---

## Progress

### Enroll in Course

Enroll the authenticated student in a course.

**Endpoint**: `POST /progress/enroll`

**Authentication**: Required (Student only)

**Request Body**:
```json
{
  "courseId": "course-uuid"
}
```

**Response** (201):
```json
{
  "success": true,
  "message": "Successfully enrolled in course",
  "data": {
    "id": "progress-uuid",
    "studentId": "student-uuid",
    "courseId": "course-uuid",
    "overallProgress": 0,
    "enrolledAt": "2025-12-18T00:00:00.000Z"
  }
}
```

---

### Get My Courses

Get all courses the authenticated student is enrolled in.

**Endpoint**: `GET /progress/my-courses`

**Authentication**: Required (Student only)

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "progress-uuid",
      "studentId": "student-uuid",
      "courseId": "course-uuid",
      "overallProgress": 45,
      "enrolledAt": "2025-12-18T00:00:00.000Z",
      "course": {
        "title": "Web Development Bootcamp",
        "description": "Complete web dev course"
      }
    }
  ]
}
```

---

### Complete Chapter

Mark a chapter as completed.

**Endpoint**: `POST /progress/complete-chapter`

**Authentication**: Required (Student only)

**Request Body**:
```json
{
  "chapterId": "chapter-uuid"
}
```

**Response** (200):
```json
{
  "success": true,
  "message": "Chapter marked as complete",
  "data": {
    "progressId": "progress-uuid",
    "chapterId": "chapter-uuid",
    "completedAt": "2025-12-20T15:30:00.000Z",
    "newOverallProgress": 50
  }
}
```

---

### Get Course Progress

Get detailed progress for a specific course.

**Endpoint**: `GET /progress/course/:courseId`

**Authentication**: Required (Student only)

**Response** (200):
```json
{
  "success": true,
  "data": {
    "courseId": "course-uuid",
    "overallProgress": 60,
    "completedChapters": ["chapter-1", "chapter-2", "chapter-3"],
    "totalChapters": 5,
    "enrolledAt": "2025-12-18T00:00:00.000Z"
  }
}
```

---

## Certificates

### Generate Certificate

Generate a certificate for a completed course.

**Endpoint**: `POST /certificates/generate`

**Authentication**: Required (Student only)

**Request Body**:
```json
{
  "courseId": "course-uuid"
}
```

**Response** (201):
```json
{
  "success": true,
  "message": "Certificate generated successfully",
  "data": {
    "id": "certificate-uuid",
    "studentId": "student-uuid",
    "courseId": "course-uuid",
    "issuedAt": "2025-12-20T00:00:00.000Z",
    "certificateUrl": "/certificates/download/certificate-uuid"
  }
}
```

**Requirements**:
- Student must have completed 100% of the course
- Each student can only generate one certificate per course

---

### Download Certificate

Download a certificate as PDF.

**Endpoint**: `GET /certificates/download/:id`

**Authentication**: Required

**Response** (200):
- Content-Type: `application/pdf`
- Returns PDF file for download

---

### Get My Certificates

Get all certificates earned by the authenticated student.

**Endpoint**: `GET /certificates/my-certificates`

**Authentication**: Required (Student only)

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "certificate-uuid",
      "studentId": "student-uuid",
      "courseId": "course-uuid",
      "issuedAt": "2025-12-20T00:00:00.000Z",
      "course": {
        "title": "Web Development Bootcamp",
        "mentorId": "mentor-uuid"
      }
    }
  ]
}
```

---

## Admin

### Get All Users

Retrieve all users in the system.

**Endpoint**: `GET /admin/users`

**Authentication**: Required (Admin only)

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "user-uuid",
      "email": "user@example.com",
      "fullName": "John Doe",
      "role": "student",
      "isApproved": true,
      "createdAt": "2025-12-18T00:00:00.000Z"
    }
  ]
}
```

---

### Get Pending Mentors

Get all mentor accounts awaiting approval.

**Endpoint**: `GET /admin/pending-mentors`

**Authentication**: Required (Admin only)

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "mentor-uuid",
      "email": "mentor@example.com",
      "fullName": "Jane Smith",
      "role": "mentor",
      "isApproved": false,
      "createdAt": "2025-12-18T00:00:00.000Z"
    }
  ]
}
```

---

### Approve Mentor

Approve a pending mentor account.

**Endpoint**: `POST /admin/approve-mentor/:id`

**Authentication**: Required (Admin only)

**Response** (200):
```json
{
  "success": true,
  "message": "Mentor approved successfully",
  "data": {
    "id": "mentor-uuid",
    "isApproved": true
  }
}
```

---

### Delete User

Delete a user from the system (cascades to related data).

**Endpoint**: `DELETE /admin/users/:id`

**Authentication**: Required (Admin only)

**Response** (200):
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

**Notes**:
- Deletes all user-related data (courses, progress, certificates)
- Cannot delete your own admin account

---

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Duplicate resource |
| 500 | Internal Server Error |

## Authentication Headers

All protected endpoints require the JWT token in the Authorization header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

The token is returned from `/auth/register` and `/auth/login` endpoints.

## Rate Limiting

Currently, no rate limiting is implemented. For production deployment, consider adding rate limiting middleware.

## CORS

The backend allows requests from the frontend origin (`http://localhost:5173` in development).
