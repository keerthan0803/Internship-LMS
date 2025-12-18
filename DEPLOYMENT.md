# Deployment Guide

Complete guide for deploying the Internship LMS to production.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Database Setup (Supabase)](#database-setup-supabase)
- [Backend Deployment (Railway/Render)](#backend-deployment)
- [Frontend Deployment (Vercel/Netlify)](#frontend-deployment)
- [Environment Variables](#environment-variables)
- [Post-Deployment Steps](#post-deployment-steps)
- [Monitoring & Maintenance](#monitoring--maintenance)

## Prerequisites

- GitHub account
- Supabase account (database)
- Railway/Render account (backend hosting)
- Vercel/Netlify account (frontend hosting)
- Domain name (optional)

## Database Setup (Supabase)

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in project details:
   - **Name**: internship-lms
   - **Database Password**: (save this securely)
   - **Region**: Choose closest to your users

### 2. Run Database Migrations

In Supabase SQL Editor, run the following SQL:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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

-- Chapters table
CREATE TABLE chapters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  "order" INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Assignments table
CREATE TABLE assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chapter_id UUID REFERENCES chapters(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  due_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Progress table
CREATE TABLE progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  overall_progress INTEGER DEFAULT 0,
  enrolled_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(student_id, course_id)
);

-- Chapter progress table
CREATE TABLE chapter_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  progress_id UUID REFERENCES progress(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES chapters(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP,
  UNIQUE(progress_id, chapter_id)
);

-- Certificates table
CREATE TABLE certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  issued_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(student_id, course_id)
);

-- Create indexes for better performance
CREATE INDEX idx_courses_mentor_id ON courses(mentor_id);
CREATE INDEX idx_chapters_course_id ON chapters(course_id);
CREATE INDEX idx_assignments_chapter_id ON assignments(chapter_id);
CREATE INDEX idx_progress_student_id ON progress(student_id);
CREATE INDEX idx_progress_course_id ON progress(course_id);
CREATE INDEX idx_chapter_progress_progress_id ON chapter_progress(progress_id);
CREATE INDEX idx_certificates_student_id ON certificates(student_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chapters_updated_at BEFORE UPDATE ON chapters
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_progress_updated_at BEFORE UPDATE ON progress
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 3. Get Database Connection String

1. In Supabase, go to **Settings** → **Database**
2. Copy the **Connection string** (URI format)
3. Replace `[YOUR-PASSWORD]` with your database password
4. Save this for backend deployment

## Backend Deployment

### Option A: Railway

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Connect your repository
   - Select the repository

3. **Configure Build Settings**
   - Root Directory: `/backend`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`

4. **Set Environment Variables**
   ```
   PORT=5000
   DATABASE_URL=postgresql://postgres:[password]@db.[host].supabase.co:5432/postgres
   JWT_SECRET=your-super-secret-production-jwt-key-min-32-chars
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend.vercel.app
   ```

5. **Deploy**
   - Railway will automatically deploy
   - Copy the public URL (e.g., `https://your-app.railway.app`)

### Option B: Render

1. **Create Render Account**
   - Go to [render.com](https://render.com)
   - Sign up with GitHub

2. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect GitHub repository
   - Select repository

3. **Configure Service**
   - **Name**: internship-lms-backend
   - **Root Directory**: `backend`
   - **Environment**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: Free (or paid for better performance)

4. **Set Environment Variables** (same as Railway above)

5. **Deploy**
   - Click "Create Web Service"
   - Copy the service URL

## Frontend Deployment

### Option A: Vercel (Recommended)

1. **Install Vercel CLI** (optional)
   ```bash
   npm install -g vercel
   ```

2. **Deploy via GitHub**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New" → "Project"
   - Import your GitHub repository
   - Configure:
     - **Framework Preset**: Vite
     - **Root Directory**: `frontend`
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`

3. **Set Environment Variables**
   ```
   VITE_API_URL=https://your-backend.railway.app/api
   ```

4. **Deploy**
   - Click "Deploy"
   - Vercel will auto-deploy on every push to main branch

### Option B: Netlify

1. **Create Netlify Account**
   - Go to [netlify.com](https://netlify.com)
   - Sign up with GitHub

2. **Create New Site**
   - Click "Add new site" → "Import an existing project"
   - Connect to GitHub
   - Select repository

3. **Configure Build**
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`

4. **Set Environment Variables**
   ```
   VITE_API_URL=https://your-backend.railway.app/api
   ```

5. **Deploy**
   - Click "Deploy site"

## Environment Variables

### Backend (.env)

```env
# Server
PORT=5000
NODE_ENV=production

# Database
DATABASE_URL=postgresql://postgres:[password]@db.[host].supabase.co:5432/postgres

# Authentication
JWT_SECRET=your-super-secret-production-jwt-key-min-32-chars-long

# CORS
FRONTEND_URL=https://your-frontend.vercel.app
```

### Frontend (.env)

```env
VITE_API_URL=https://your-backend.railway.app/api
```

## Post-Deployment Steps

### 1. Create Admin User

Since admin users can only be created by existing admins, you need to manually create the first admin:

**Option A: Direct Database Insert**

Run this in Supabase SQL Editor:

```sql
-- Hash the password "admin123" with bcrypt (cost factor 10)
-- In production, generate this hash using bcrypt locally
INSERT INTO users (email, password, full_name, role, is_approved)
VALUES (
  'admin@yourdomain.com',
  '$2b$10$YourBcryptHashedPasswordHere',
  'System Administrator',
  'admin',
  true
);
```

**Option B: Register as Student, then Promote**

1. Register normally as student
2. Run SQL to promote to admin:

```sql
UPDATE users
SET role = 'admin', is_approved = true
WHERE email = 'your-email@example.com';
```

### 2. Test the Deployment

1. **Test Frontend**
   - Visit your frontend URL
   - Check console for errors
   - Verify API connection

2. **Test Backend**
   - Visit `https://your-backend.railway.app/health` (if you add a health endpoint)
   - Test login/register endpoints

3. **Test Full Flow**
   - Register as student
   - Register as mentor
   - Login as admin and approve mentor
   - Login as mentor and create course
   - Login as student and enroll in course

### 3. Configure CORS

In `backend/src/server.ts`, ensure CORS is properly configured:

```typescript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
```

### 4. Set Up Custom Domain (Optional)

**Vercel:**
1. Go to project settings
2. Navigate to "Domains"
3. Add your custom domain
4. Update DNS records as instructed

**Railway/Render:**
1. Go to service settings
2. Add custom domain
3. Update DNS records

## Monitoring & Maintenance

### 1. Database Backups

Supabase automatically backs up your database daily. To create manual backups:

1. Go to Supabase project
2. Navigate to **Database** → **Backups**
3. Click "Create backup"

### 2. Application Logs

**Railway:**
- View logs in Railway dashboard
- Set up log retention

**Render:**
- View logs in Render dashboard
- Upgrade plan for longer log retention

### 3. Error Monitoring (Optional)

Consider adding error monitoring:

- **Sentry**: Error tracking and performance monitoring
- **LogRocket**: Session replay and error tracking
- **Datadog**: Full-stack monitoring

### 4. Performance Monitoring

1. **Frontend**: Use Vercel Analytics or Google Analytics
2. **Backend**: Monitor response times in Railway/Render
3. **Database**: Use Supabase dashboard to monitor queries

### 5. Security Best Practices

- [ ] Use strong JWT secret (min 32 characters)
- [ ] Enable HTTPS only (default on Vercel/Railway)
- [ ] Implement rate limiting for production
- [ ] Regular dependency updates: `npm audit fix`
- [ ] Monitor Supabase for suspicious activity
- [ ] Use environment variables, never commit secrets
- [ ] Implement API rate limiting
- [ ] Add request validation middleware
- [ ] Set up database connection pooling

## Troubleshooting

### Backend Issues

**Database Connection Fails:**
```bash
# Check DATABASE_URL format
# Ensure IP is whitelisted in Supabase (or disable IP restrictions)
# Verify database password is correct
```

**Port Already in Use:**
```bash
# Railway/Render handle this automatically
# For local testing, change PORT in .env
```

### Frontend Issues

**API Requests Fail:**
- Check VITE_API_URL is correct (must end with `/api`)
- Verify CORS settings on backend
- Check browser console for errors

**Environment Variables Not Loading:**
- Ensure variables start with `VITE_`
- Rebuild the application after adding variables
- In Vercel, redeploy after adding env vars

### Common Errors

**401 Unauthorized:**
- Check JWT_SECRET matches between environments
- Verify token is being sent in Authorization header

**403 Forbidden:**
- Check user role and permissions
- Verify mentor is approved (for mentor endpoints)

**500 Internal Server Error:**
- Check backend logs
- Verify database connection
- Ensure all environment variables are set

## Scaling Considerations

As your application grows:

1. **Database**: Upgrade Supabase plan for more connections
2. **Backend**: Upgrade Railway/Render plan for better performance
3. **Frontend**: Vercel scales automatically
4. **CDN**: Use Vercel's edge network or Cloudflare
5. **Caching**: Implement Redis for session management
6. **Load Balancing**: Consider multiple backend instances

## Cost Estimates (Free Tier)

- **Supabase**: Free tier includes 500MB database, 2GB bandwidth
- **Railway**: $5 credit/month, $0.000231/GB-hr for usage
- **Render**: Free tier with 750 hours/month (auto-sleep after inactivity)
- **Vercel**: Free tier with unlimited deployments, 100GB bandwidth

**Estimated Monthly Cost**: $0-15 depending on usage

## CI/CD Pipeline (Optional)

Set up automatic testing before deployment:

**GitHub Actions** (`.github/workflows/test.yml`):

```yaml
name: Test and Deploy

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '16'
    
    - name: Install backend dependencies
      working-directory: ./backend
      run: npm install
    
    - name: Run backend tests
      working-directory: ./backend
      run: npm test
    
    - name: Install frontend dependencies
      working-directory: ./frontend
      run: npm install
    
    - name: Build frontend
      working-directory: ./frontend
      run: npm run build
```

---

**Deployment Complete!** 🚀

Your Internship LMS is now live and ready for production use.
