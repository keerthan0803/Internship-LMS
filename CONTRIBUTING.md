# Contributing to Internship LMS

Thank you for considering contributing to the Internship Learning Management System! This document provides guidelines for contributing to the project.

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing Requirements](#testing-requirements)
- [Documentation](#documentation)

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors, regardless of experience level, background, or identity.

### Expected Behavior

- Be respectful and constructive in discussions
- Welcome newcomers and help them get started
- Accept constructive criticism gracefully
- Focus on what's best for the project and community

### Unacceptable Behavior

- Harassment, discrimination, or offensive comments
- Trolling or insulting/derogatory comments
- Publishing others' private information
- Unprofessional conduct

## Getting Started

### 1. Fork the Repository

```bash
# Click "Fork" on GitHub, then clone your fork
git clone https://github.com/YOUR_USERNAME/intenship-1.git
cd intenship-1
```

### 2. Set Up Development Environment

Follow the [SETUP.md](./SETUP.md) guide to configure your local environment.

### 3. Create a Branch

```bash
# Create a new branch for your feature/fix
git checkout -b feature/your-feature-name

# Or for bug fixes
git checkout -b fix/issue-description
```

Branch naming conventions:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `test/` - Test additions or fixes
- `refactor/` - Code refactoring

## Development Process

### Test-Driven Development (TDD)

This project follows TDD principles. When adding new features:

1. **Write Tests First**
   ```bash
   cd backend/src/__tests__
   # Create or update test file
   # Write failing tests for new functionality
   ```

2. **Run Tests (should fail)**
   ```bash
   npm test
   ```

3. **Implement Feature**
   ```bash
   # Write minimal code to make tests pass
   ```

4. **Run Tests (should pass)**
   ```bash
   npm test
   ```

5. **Refactor**
   ```bash
   # Improve code quality while keeping tests passing
   ```

### Backend Development

**File Structure:**
```
backend/src/
├── __tests__/       # Test files (*.test.ts)
├── middleware/      # Express middleware
├── routes/          # API route handlers
├── types/           # TypeScript type definitions
├── db.ts           # Database connection
└── server.ts       # Express server setup
```

**Adding a New API Endpoint:**

1. Write tests in `__tests__/`
2. Create route handler in `routes/`
3. Add route to `server.ts`
4. Update types in `types/index.ts`
5. Document in `API.md`

### Frontend Development

**File Structure:**
```
frontend/src/
├── components/      # Reusable components
│   ├── common/     # Buttons, Inputs, etc.
│   └── layout/     # Headers, Footers, etc.
├── pages/          # Page components
├── context/        # React Context
├── services/       # API calls
├── types/          # TypeScript interfaces
└── App.tsx        # Main app
```

**Adding a New Component:**

1. Create component in appropriate directory
2. Use TypeScript for props
3. Follow existing component patterns
4. Use Tailwind CSS for styling
5. Ensure responsive design

## Pull Request Process

### Before Submitting

- [ ] All tests pass: `npm test`
- [ ] Code follows style guidelines
- [ ] New tests added for new features
- [ ] Documentation updated (if needed)
- [ ] No console.log or debugging code
- [ ] Git commit messages are clear

### Submitting a Pull Request

1. **Update Your Branch**
   ```bash
   git fetch origin
   git rebase origin/main
   ```

2. **Push Your Changes**
   ```bash
   git push origin feature/your-feature-name
   ```

3. **Create Pull Request**
   - Go to GitHub repository
   - Click "New Pull Request"
   - Select your branch
   - Fill out the PR template

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] All existing tests pass
- [ ] New tests added
- [ ] Tested manually

## Checklist
- [ ] Code follows project style
- [ ] Self-reviewed the code
- [ ] Commented complex code
- [ ] Updated documentation
- [ ] No merge conflicts
```

### Review Process

- PRs require at least one approval
- Address review comments promptly
- Keep discussions professional
- Be open to feedback

## Coding Standards

### TypeScript

```typescript
// ✅ Good: Explicit types
interface User {
  id: string;
  email: string;
  role: UserRole;
}

function getUser(id: string): Promise<User> {
  // Implementation
}

// ❌ Bad: Implicit any
function getUser(id) {
  // Implementation
}
```

### Code Style

**General:**
- Use meaningful variable names
- Keep functions small and focused
- Avoid deep nesting
- Comment complex logic

**Backend:**
```typescript
// ✅ Good: Clear error handling
try {
  const user = await db.query('SELECT * FROM users WHERE id = $1', [id]);
  if (user.rows.length === 0) {
    return res.status(404).json({ 
      success: false, 
      message: 'User not found' 
    });
  }
  return res.json({ success: true, data: user.rows[0] });
} catch (error) {
  console.error('Error fetching user:', error);
  return res.status(500).json({ 
    success: false, 
    message: 'Internal server error' 
  });
}
```

**Frontend:**
```typescript
// ✅ Good: Proper React patterns
const MyComponent: React.FC<Props> = ({ prop1, prop2 }) => {
  const [state, setState] = useState<string>('');
  
  useEffect(() => {
    // Side effects
  }, [dependencies]);
  
  return <div>{/* JSX */}</div>;
};
```

### Commit Messages

Follow conventional commits:

```bash
# Format
<type>(<scope>): <subject>

# Examples
feat(auth): add password reset functionality
fix(courses): resolve enrollment duplicate issue
docs(readme): update installation instructions
test(progress): add tests for chapter completion
refactor(api): simplify error handling
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `test`: Tests
- `refactor`: Code refactoring
- `style`: Formatting
- `chore`: Maintenance

## Testing Requirements

### Backend Tests

**Minimum Requirements:**
- All new endpoints must have tests
- Maintain 85%+ code coverage
- Test happy paths and error cases
- Test authentication and authorization

**Test Structure:**
```typescript
describe('Feature Name', () => {
  beforeAll(async () => {
    // Setup
  });

  afterAll(async () => {
    // Cleanup
  });

  describe('GET /api/endpoint', () => {
    it('should return data when authenticated', async () => {
      // Arrange
      const token = 'valid-token';
      
      // Act
      const response = await request(app)
        .get('/api/endpoint')
        .set('Authorization', `Bearer ${token}`);
      
      // Assert
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should return 401 when not authenticated', async () => {
      // Test implementation
    });
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific file
npm test -- auth.test.ts

# Watch mode
npm run test:watch
```

## Documentation

### When to Update Documentation

Update docs when:
- Adding new API endpoints → Update `API.md`
- Changing environment variables → Update `SETUP.md`, `DEPLOYMENT.md`
- Adding new features → Update `README.md`
- Changing deployment process → Update `DEPLOYMENT.md`

### Documentation Style

- Use clear, concise language
- Provide code examples
- Include error messages and solutions
- Use proper markdown formatting
- Add table of contents for long docs

## Common Contribution Scenarios

### Adding a New API Endpoint

1. Write tests in `backend/src/__tests__/`
2. Implement route handler
3. Add middleware if needed
4. Update API.md documentation
5. Submit PR with tests passing

### Adding a New Frontend Page

1. Create page component in `frontend/src/pages/`
2. Add route in `App.tsx`
3. Connect to API service
4. Style with Tailwind CSS
5. Test manually and submit PR

### Fixing a Bug

1. Create test that reproduces the bug
2. Fix the bug
3. Verify test passes
4. Check no other tests broke
5. Submit PR with clear description

## Getting Help

- **Questions**: Open a GitHub Discussion
- **Bugs**: Open a GitHub Issue
- **Features**: Open a GitHub Issue with [Feature Request] tag
- **Security**: Email maintainers directly (don't open public issue)

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Project documentation

Thank you for contributing to Internship LMS! 🎉
