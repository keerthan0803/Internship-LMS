# Internship Learning Management System (LMS)

A production-grade, full-stack Learning Management System designed for internship programs. Built with Test-Driven Development (TDD) principles, featuring comprehensive course management, role-based access control (RBAC), progress tracking, and automated certificate generation.

## 🎯 Features

### Authentication & Authorization
- JWT-based authentication with 7-day token expiration
- Role-Based Access Control (RBAC): Admin, Mentor, Student
- Secure password hashing with bcrypt
- Protected routes with role verification

### Course Management
- **Mentors**: Create, update, and delete courses
- **Students**: Browse and enroll in courses
- Hierarchical structure: Courses → Chapters → Assignments
- Rich course descriptions and duration tracking

### Progress Tracking
- Real-time progress calculation
- Chapter-level completion tracking
- Assignment submission and grading
- Overall course progress percentage

### Certificate Generation
- Automatic PDF certificate generation upon course completion
- PDFKit-powered certificate design
- Downloadable certificates with unique IDs

### Admin Features
- User management dashboard
- Mentor approval workflow
- User deletion with cascade handling
- System-wide statistics and analytics

## 🏗️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Language**: TypeScript 5.3.3
- **Framework**: Express 4.18.2
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: JWT (jsonwebtoken 9.0.2)
- **Password Security**: bcrypt 5.1.1
- **PDF Generation**: PDFKit 0.15.0
- **Testing**: Jest 29.7.0 + Supertest 6.3.3
- **Code Coverage**: 85%+ with 117 passing tests

### Frontend
- **Build Tool**: Vite 7.3.0
- **Framework**: React 18
- **Language**: TypeScript
- **Routing**: React Router v6
- **HTTP Client**: Axios with interceptors
- **Styling**: Tailwind CSS v3
- **State Management**: React Context API

### DevOps
- **Version Control**: Git
- **Package Manager**: npm
- **Environment Variables**: dotenv

## 📋 Prerequisites

- Node.js 16.x or higher
- npm 8.x or higher
- PostgreSQL database (or Supabase account)
- Git

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd intenship-1
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file in the backend directory:

```env
PORT=5000
DATABASE_URL=postgresql://user:password@host:port/database
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

### 3. Database Setup

The application uses the following database schema:

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'mentor', 'admin')),
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Courses table
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  mentor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  duration VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Additional tables for chapters, assignments, progress, and certificates
-- See backend/src/types/index.ts for complete schema
```

### 4. Frontend Setup

```bash
cd frontend
npm install
```

Create `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

## 🏃 Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend runs on: http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs on: http://localhost:5173

### Production Build

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## 🧪 Testing

### Backend Tests

Run all tests:
```bash
cd backend
npm test
```

Run tests with coverage:
```bash
npm run test:coverage
```

Run tests in watch mode:
```bash
npm run test:watch
```

**Test Results:**
- ✅ 117 tests passing
- 📊 85%+ code coverage
- 🎯 Test-Driven Development (TDD) approach

### Test Structure
```
backend/src/__tests__/
├── auth.test.ts          # Authentication & registration
├── courses.test.ts       # Course CRUD operations
├── chapters.test.ts      # Chapter management
├── assignments.test.ts   # Assignment handling
├── progress.test.ts      # Progress tracking
├── certificates.test.ts  # Certificate generation
└── admin.test.ts         # Admin operations
```

## 📚 API Documentation

See [API.md](./API.md) for comprehensive API documentation.

### Quick Reference

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

#### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create course (Mentor only)
- `GET /api/courses/:id` - Get course details
- `PUT /api/courses/:id` - Update course (Mentor only)
- `DELETE /api/courses/:id` - Delete course (Mentor only)

#### Progress
- `POST /api/progress/enroll` - Enroll in course
- `GET /api/progress/my-courses` - Get enrolled courses
- `POST /api/progress/complete-chapter` - Mark chapter complete

#### Admin
- `GET /api/admin/users` - Get all users
- `POST /api/admin/approve-mentor/:id` - Approve mentor
- `DELETE /api/admin/users/:id` - Delete user

## 🎭 User Roles

### Student
- Browse available courses
- Enroll in courses
- Track learning progress
- Submit assignments
- Download certificates

### Mentor
- Create and manage courses
- Add chapters and assignments
- View student progress
- Grade submissions
- Requires admin approval

### Admin
- Approve mentor registrations
- Manage all users
- Delete users
- System-wide oversight

## 📱 Usage Examples

### Register a New User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@example.com",
    "password": "password123",
    "fullName": "John Doe",
    "role": "student"
  }'
```

### Create a Course (Mentor)
```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Introduction to Web Development",
    "description": "Learn HTML, CSS, and JavaScript basics",
    "duration": "6 weeks"
  }'
```

## 🔒 Security Features

- Password hashing with bcrypt (10 salt rounds)
- JWT token authentication with expiration
- Protected API routes with middleware
- Role-based authorization checks
- SQL injection prevention (parameterized queries)
- Input validation and sanitization
- CORS configuration for frontend access

## 🗂️ Project Structure

```
intenship-1/
├── backend/
│   ├── src/
│   │   ├── __tests__/         # Test files
│   │   ├── middleware/        # Auth & RBAC middleware
│   │   ├── routes/            # API routes
│   │   ├── types/             # TypeScript types
│   │   ├── db.ts              # Database connection
│   │   └── server.ts          # Express server
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── common/        # Button, Input, Card, etc.
│   │   │   └── layout/        # Layout components
│   │   ├── pages/             # Page components
│   │   │   ├── auth/          # Login, Register
│   │   │   ├── student/       # Student dashboard
│   │   │   ├── mentor/        # Mentor dashboard
│   │   │   └── admin/         # Admin dashboard
│   │   ├── context/           # React Context (Auth)
│   │   ├── services/          # API service layer
│   │   ├── types/             # TypeScript interfaces
│   │   ├── App.tsx            # Main app component
│   │   └── main.tsx           # Entry point
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## 🐛 Troubleshooting

### Backend Issues

**Database Connection Error:**
- Verify DATABASE_URL in `.env`
- Check PostgreSQL is running
- Ensure database exists

**JWT Token Errors:**
- Verify JWT_SECRET is set
- Check token expiration (7 days)
- Clear localStorage and re-login

### Frontend Issues

**API Connection Failed:**
- Ensure backend is running on port 5000
- Verify VITE_API_URL in frontend `.env`
- Check CORS configuration

**Tailwind CSS Not Working:**
- Ensure Tailwind v3 is installed
- Verify `postcss.config.js` exists
- Check `@tailwind` directives in `index.css`

## 🤝 Contributing

This project was built with Test-Driven Development principles. When contributing:

1. Write tests first for new features
2. Ensure all tests pass: `npm test`
3. Maintain code coverage above 85%
4. Follow TypeScript best practices
5. Use meaningful commit messages

## 📄 License

This project is available for educational purposes.

## 👥 Authors

Built as a comprehensive internship LMS demonstration project.

## 🙏 Acknowledgments

- Built with Test-Driven Development (TDD)
- Follows REST API best practices
- Implements comprehensive RBAC
- Production-ready architecture

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Verify environment variables
4. Check test coverage for expected behavior

---

**Note**: This is a demonstration project showcasing modern full-stack development practices, TDD methodology, and production-ready architecture patterns.
