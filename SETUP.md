# Environment Setup Guide

Complete guide for setting up the development environment for the Internship LMS.

## Table of Contents
- [System Requirements](#system-requirements)
- [Installing Prerequisites](#installing-prerequisites)
- [Database Setup](#database-setup)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Running the Application](#running-the-application)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

## System Requirements

### Minimum Requirements
- **OS**: Windows 10/11, macOS 10.15+, or Linux (Ubuntu 20.04+)
- **RAM**: 4GB minimum, 8GB recommended
- **Disk Space**: 2GB free space
- **Internet**: Required for package installation

### Required Software
- **Node.js**: Version 16.x or higher
- **npm**: Version 8.x or higher (comes with Node.js)
- **Git**: Latest version
- **Code Editor**: VS Code (recommended) or any text editor
- **PostgreSQL**: Version 13+ (or Supabase account)

## Installing Prerequisites

### 1. Install Node.js and npm

**Windows:**
1. Download from [nodejs.org](https://nodejs.org)
2. Run the installer (`.msi` file)
3. Verify installation:
   ```bash
   node --version  # Should show v16.x.x or higher
   npm --version   # Should show 8.x.x or higher
   ```

**macOS:**
```bash
# Using Homebrew
brew install node

# Verify
node --version
npm --version
```

**Linux (Ubuntu/Debian):**
```bash
# Using NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify
node --version
npm --version
```

### 2. Install Git

**Windows:**
1. Download from [git-scm.com](https://git-scm.com)
2. Run installer with default settings

**macOS:**
```bash
brew install git
```

**Linux:**
```bash
sudo apt-get update
sudo apt-get install git
```

Verify:
```bash
git --version
```

### 3. Install VS Code (Recommended)

1. Download from [code.visualstudio.com](https://code.visualstudio.com)
2. Install the following extensions:
   - ESLint
   - Prettier
   - TypeScript and JavaScript Language Features
   - Tailwind CSS IntelliSense
   - GitLens

### 4. Install PostgreSQL (Local Development)

**Option A: Local PostgreSQL**

**Windows:**
1. Download from [postgresql.org](https://www.postgresql.org/download/windows/)
2. Run installer
3. Remember the password you set for `postgres` user
4. Default port: 5432

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux:**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Option B: Supabase (Recommended for beginners)**
1. Go to [supabase.com](https://supabase.com)
2. Sign up for free account
3. Create new project
4. Copy connection string from Settings → Database

## Database Setup

### Using Supabase (Recommended)

1. **Create Project**
   - Go to Supabase dashboard
   - Click "New Project"
   - Fill in project name and password
   - Choose region closest to you

2. **Get Connection String**
   - Navigate to Settings → Database
   - Copy the Connection String (URI format)
   - It looks like: `postgresql://postgres:[PASSWORD]@db.xxx.supabase.co:5432/postgres`

3. **Run Migrations**
   - Go to SQL Editor in Supabase
   - Copy SQL from `backend/migrations/init.sql` (create this file)
   - Execute the SQL

### Using Local PostgreSQL

1. **Create Database**
   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create database
   CREATE DATABASE internship_lms;
   
   # Exit
   \q
   ```

2. **Note Your Connection String**
   ```
   postgresql://postgres:your_password@localhost:5432/internship_lms
   ```

## Backend Setup

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

This installs all required packages:
- express (web framework)
- typescript (type safety)
- pg (PostgreSQL client)
- jsonwebtoken (authentication)
- bcrypt (password hashing)
- jest (testing)
- And more...

### 3. Create Environment File

Create `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DATABASE_URL=postgresql://postgres:password@localhost:5432/internship_lms
# OR for Supabase:
# DATABASE_URL=postgresql://postgres:[PASSWORD]@db.xxx.supabase.co:5432/postgres

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-at-least-32-characters-long

# CORS Configuration (Frontend URL)
FRONTEND_URL=http://localhost:5173
```

**Important**: 
- Replace `password` with your actual database password
- Use a strong JWT_SECRET (min 32 characters)
- Never commit `.env` to version control

### 4. Test Database Connection

```bash
npm run dev
```

If you see:
```
✓ Database connected successfully
Server running on port 5000
```

Your backend is ready! ✅

### 5. Run Database Migrations

If migrations are set up:
```bash
npm run migrate
```

Or manually run SQL from `backend/migrations/init.sql` in your database.

## Frontend Setup

### 1. Navigate to Frontend Directory

```bash
cd frontend
```

### 2. Install Dependencies

```bash
npm install
```

This installs:
- react (UI library)
- react-router-dom (routing)
- axios (HTTP client)
- tailwindcss (styling)
- vite (build tool)
- And more...

### 3. Create Environment File

Create `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

**Note**: Environment variables in Vite must start with `VITE_`

### 4. Verify Tailwind Configuration

Ensure these files exist:

**tailwind.config.js:**
```javascript
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
      },
    },
  },
  plugins: [],
}
```

**postcss.config.js:**
```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

**src/index.css:**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## Running the Application

### Development Mode

You need **two terminal windows**:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

Expected output:
```
[nodemon] starting `ts-node src/server.ts`
✓ Database connected successfully
Server running on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Expected output:
```
VITE v7.3.0  ready in 1153 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Access the Application

1. Open browser
2. Go to `http://localhost:5173`
3. You should see the landing page
4. Test registration and login

## Testing

### Backend Tests

Run all tests:
```bash
cd backend
npm test
```

Run with coverage:
```bash
npm run test:coverage
```

Watch mode (re-runs on file changes):
```bash
npm run test:watch
```

Run specific test file:
```bash
npm test -- auth.test.ts
```

### Expected Test Results

```
Test Suites: 7 passed, 7 total
Tests:       117 passed, 117 total
Snapshots:   0 total
Time:        12.345 s
Coverage:    85%+
```

## Development Workflow

### 1. Start Development Servers

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

### 2. Make Changes

- Backend changes: Server auto-restarts (nodemon)
- Frontend changes: Page auto-reloads (Vite HMR)

### 3. Test Your Changes

- Backend: Run `npm test` in backend directory
- Frontend: Manual testing in browser

### 4. Check for Errors

**Backend:**
- Check terminal output
- Look for TypeScript errors
- Run tests

**Frontend:**
- Check browser console (F12)
- Look for network errors (F12 → Network tab)
- Check TypeScript errors in VS Code

## Troubleshooting

### Backend Issues

**Port 5000 Already in Use:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

**Database Connection Error:**
```bash
# Check if PostgreSQL is running
# Windows
services.msc  # Look for PostgreSQL

# macOS
brew services list

# Linux
sudo systemctl status postgresql

# Verify DATABASE_URL in .env
# Test connection manually:
psql "postgresql://postgres:password@localhost:5432/internship_lms"
```

**TypeScript Errors:**
```bash
# Rebuild TypeScript
npm run build

# Check for type errors
npx tsc --noEmit
```

**Module Not Found:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Frontend Issues

**Vite Not Starting:**
```bash
# Clear Vite cache
rm -rf node_modules/.vite

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**Tailwind CSS Not Working:**
```bash
# Verify Tailwind v3 is installed
npm list tailwindcss
# Should show 3.x.x, not 4.x.x

# If v4 is installed:
npm uninstall tailwindcss @tailwindcss/postcss
npm install -D tailwindcss@^3 postcss autoprefixer
```

**API Requests Failing:**
- Check backend is running on port 5000
- Verify VITE_API_URL in `.env`
- Check browser console for CORS errors
- Verify token is being sent in requests

**Environment Variables Not Loading:**
- Ensure variables start with `VITE_`
- Restart dev server after changing `.env`
- Check file is named `.env` exactly

### Common Errors

**401 Unauthorized:**
- Token expired (login again)
- Token not being sent (check localStorage)
- JWT_SECRET mismatch between requests

**403 Forbidden:**
- User role doesn't have permission
- Mentor account not approved

**404 Not Found:**
- Wrong API endpoint
- Resource doesn't exist
- Check API URL in .env

**500 Internal Server Error:**
- Check backend terminal for error details
- Database connection issue
- Missing environment variables

## VS Code Configuration

Create `.vscode/settings.json` in project root:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "files.exclude": {
    "**/.git": true,
    "**/node_modules": true,
    "**/dist": true
  }
}
```

## Next Steps

1. ✅ Environment set up
2. ✅ Backend running
3. ✅ Frontend running
4. ✅ Tests passing

**Now you can:**
- Register users
- Create courses (as mentor)
- Enroll in courses (as student)
- Track progress
- Generate certificates

**Development Tips:**
- Keep both terminals open while developing
- Use VS Code debugger for backend debugging
- Use React DevTools browser extension for frontend debugging
- Run tests frequently to catch issues early
- Check git status before committing: `git status`

## Additional Resources

- [Node.js Documentation](https://nodejs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [Express.js Guide](https://expressjs.com)
- [Vite Guide](https://vitejs.dev/guide)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs)

---

**Happy Coding!** 🚀
