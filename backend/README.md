# Backend

This is the backend API for the Internship Learning Management System.

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase credentials:
```bash
cp .env.example .env
```

### 3. Run Development Server
```bash
npm run dev
```

The server will start on `http://localhost:5000`

### 4. Run Tests
```bash
npm test
```

### 5. Build for Production
```bash
npm run build
npm start
```

## Project Structure
```
backend/
├── src/
│   ├── config/          # Database and configuration
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Helper functions
│   ├── middleware/      # Auth and RBAC middleware (coming in Step 4-5)
│   ├── routes/          # API routes (coming in Step 4+)
│   ├── controllers/     # Route handlers (coming in Step 4+)
│   └── server.ts        # Main application entry
├── dist/                # Compiled JavaScript (generated)
├── coverage/            # Test coverage reports (generated)
└── package.json
```

## Available Scripts
- `npm run dev` - Start development server with hot reload
- `npm test` - Run all tests with coverage
- `npm test:watch` - Run tests in watch mode
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run production server

## Tech Stack
- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express
- **Database**: Supabase (PostgreSQL)
- **Testing**: Jest + Supertest
- **Auth**: JWT + bcrypt
