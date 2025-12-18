# Quick Reference

Fast lookup guide for common tasks in the Internship LMS project.

## 🚀 Quick Start Commands

### Initial Setup
```bash
# Clone and setup
git clone <repo-url>
cd intenship-1

# Backend
cd backend
npm install
# Create .env with DATABASE_URL, JWT_SECRET, PORT
npm run dev

# Frontend (new terminal)
cd frontend
npm install
# Create .env with VITE_API_URL
npm run dev
```

### Daily Development
```bash
# Start both servers
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev

# Run tests
cd backend && npm test
```

## 📁 Project Structure

```
intenship-1/
├── backend/                 # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── __tests__/      # Jest tests (117 tests)
│   │   ├── middleware/     # Auth, RBAC
│   │   ├── routes/         # API endpoints
│   │   ├── types/          # TypeScript types
│   │   ├── db.ts          # PostgreSQL connection
│   │   └── server.ts      # Express app
│   └── package.json
│
└── frontend/               # React + Vite + TypeScript
    ├── src/
    │   ├── components/    # UI components
    │   ├── pages/         # Page components
    │   ├── context/       # React Context (Auth)
    │   ├── services/      # API service layer
    │   ├── types/         # TypeScript interfaces
    │   └── App.tsx        # Main app + routes
    └── package.json
```

## 🔐 Environment Variables

### Backend (.env)
```env
PORT=5000
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=min-32-chars-secret-key
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🌐 API Endpoints Quick Reference

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register user |
| POST | `/api/auth/login` | No | Login user |

### Courses
| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/api/courses` | Yes | All | Get all courses |
| GET | `/api/courses/:id` | Yes | All | Get course by ID |
| GET | `/api/courses/my-courses` | Yes | Mentor | Get my courses |
| POST | `/api/courses` | Yes | Mentor | Create course |
| PUT | `/api/courses/:id` | Yes | Mentor | Update course |
| DELETE | `/api/courses/:id` | Yes | Mentor | Delete course |

### Progress (Student)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/progress/enroll` | Yes | Enroll in course |
| GET | `/api/progress/my-courses` | Yes | Get enrolled courses |
| POST | `/api/progress/complete-chapter` | Yes | Complete chapter |
| GET | `/api/progress/course/:id` | Yes | Get course progress |

### Admin
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/admin/users` | Yes | Get all users |
| GET | `/api/admin/pending-mentors` | Yes | Get pending mentors |
| POST | `/api/admin/approve-mentor/:id` | Yes | Approve mentor |
| DELETE | `/api/admin/users/:id` | Yes | Delete user |

## 🧪 Testing Commands

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Specific test file
npm test -- auth.test.ts

# Verbose output
npm test -- --verbose
```

## 🎨 Frontend Routes

| Path | Component | Role | Description |
|------|-----------|------|-------------|
| `/` | LandingPage | Public | Home page |
| `/login` | Login | Public | Login form |
| `/register` | Register | Public | Registration |
| `/student` | StudentDashboard | Student | Student portal |
| `/mentor` | MentorDashboard | Mentor | Mentor portal |
| `/admin` | AdminDashboard | Admin | Admin panel |

## 🔧 Common Tasks

### Create a New API Endpoint

1. **Write test** (`backend/src/__tests__/feature.test.ts`):
```typescript
describe('GET /api/new-endpoint', () => {
  it('should return data', async () => {
    const response = await request(app)
      .get('/api/new-endpoint')
      .set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
  });
});
```

2. **Add route** (`backend/src/server.ts`):
```typescript
app.get('/api/new-endpoint', authenticateToken, async (req, res) => {
  try {
    // Implementation
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error' });
  }
});
```

3. **Update frontend service** (`frontend/src/services/api.ts`):
```typescript
export const newAPI = {
  getData: () => api.get('/new-endpoint'),
};
```

### Add a New Component

1. **Create component** (`frontend/src/components/common/MyComponent.tsx`):
```typescript
import React from 'react';

interface MyComponentProps {
  title: string;
}

const MyComponent: React.FC<MyComponentProps> = ({ title }) => {
  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold">{title}</h2>
    </div>
  );
};

export default MyComponent;
```

2. **Use in page**:
```typescript
import MyComponent from '../components/common/MyComponent';

<MyComponent title="Hello World" />
```

### Database Query Pattern

```typescript
// Query with parameters (prevents SQL injection)
const result = await db.query(
  'SELECT * FROM users WHERE email = $1',
  [email]
);

// Insert
const result = await db.query(
  'INSERT INTO courses (title, description, mentor_id) VALUES ($1, $2, $3) RETURNING *',
  [title, description, mentorId]
);

// Update
const result = await db.query(
  'UPDATE courses SET title = $1 WHERE id = $2 RETURNING *',
  [newTitle, courseId]
);

// Delete
await db.query('DELETE FROM courses WHERE id = $1', [courseId]);
```

## 🐛 Debugging

### Backend Debugging

**VSCode launch.json:**
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Backend",
      "runtimeArgs": ["-r", "ts-node/register"],
      "args": ["${workspaceFolder}/backend/src/server.ts"],
      "cwd": "${workspaceFolder}/backend",
      "env": {
        "NODE_ENV": "development"
      }
    }
  ]
}
```

**Console Logging:**
```typescript
console.log('Debug:', variable);
console.error('Error:', error);
```

### Frontend Debugging

**React DevTools:**
- Install browser extension
- Inspect component state and props

**Console:**
```typescript
console.log('State:', state);
console.table(array);
```

**Network Tab:**
- Check API requests
- Verify headers and payload
- Check response

## 📊 Database Schema Quick Reference

### Users Table
```sql
id UUID PRIMARY KEY
email VARCHAR(255) UNIQUE
password VARCHAR(255)
full_name VARCHAR(255)
role VARCHAR(50) -- 'student', 'mentor', 'admin'
is_approved BOOLEAN
created_at TIMESTAMP
```

### Courses Table
```sql
id UUID PRIMARY KEY
title VARCHAR(255)
description TEXT
mentor_id UUID (FK → users)
duration VARCHAR(100)
created_at TIMESTAMP
```

### Progress Table
```sql
id UUID PRIMARY KEY
student_id UUID (FK → users)
course_id UUID (FK → courses)
overall_progress INTEGER
enrolled_at TIMESTAMP
```

## 🎯 User Roles & Permissions

| Role | Register | Approve | Create Courses | Enroll | Manage Users |
|------|----------|---------|----------------|--------|--------------|
| Student | ✅ Auto | N/A | ❌ | ✅ | ❌ |
| Mentor | ✅ Pending | 👑 Admin | ✅ | ❌ | ❌ |
| Admin | 👑 Admin | N/A | ❌ | ❌ | ✅ |

## 🔒 Security Checklist

- [ ] JWT tokens expire (7 days)
- [ ] Passwords hashed with bcrypt
- [ ] SQL injection prevented (parameterized queries)
- [ ] CORS configured
- [ ] Auth middleware on protected routes
- [ ] Role checks in endpoints
- [ ] Input validation
- [ ] Error messages don't leak sensitive info

## 📦 Key Dependencies

### Backend
- `express` - Web framework
- `pg` - PostgreSQL client
- `jsonwebtoken` - JWT auth
- `bcrypt` - Password hashing
- `typescript` - Type safety
- `jest` - Testing
- `pdfkit` - PDF generation

### Frontend
- `react` - UI library
- `react-router-dom` - Routing
- `axios` - HTTP client
- `tailwindcss` - Styling
- `vite` - Build tool

## 🚨 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Port 5000 in use | `lsof -ti:5000 \| xargs kill -9` |
| Database connection error | Check DATABASE_URL, verify PostgreSQL running |
| JWT errors | Check JWT_SECRET matches, token not expired |
| CORS errors | Verify FRONTEND_URL in backend .env |
| Tailwind not working | Ensure v3 installed, check postcss.config.js |
| Tests failing | Run `npm test` to see details, check DB connection |

## 📝 Git Workflow

```bash
# Start new feature
git checkout -b feature/my-feature

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/my-feature

# Update from main
git fetch origin
git rebase origin/main
```

## 📚 Documentation Files

- `README.md` - Project overview
- `API.md` - API documentation
- `SETUP.md` - Environment setup
- `DEPLOYMENT.md` - Deployment guide
- `CONTRIBUTING.md` - Contribution guidelines
- `AI_DISCLOSURE.md` - AI tool usage
- `QUICK_REFERENCE.md` - This file

## 🎓 Learning Resources

- [Node.js Docs](https://nodejs.org/docs)
- [React Docs](https://react.dev)
- [TypeScript Docs](https://typescriptlang.org/docs)
- [Express Guide](https://expressjs.com)
- [PostgreSQL Docs](https://postgresql.org/docs)
- [JWT.io](https://jwt.io)
- [Tailwind CSS](https://tailwindcss.com)

---

**Last Updated**: December 18, 2025  
**Version**: 1.0.0  
**Status**: Production Ready ✅
