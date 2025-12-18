import db from './db';
import bcrypt from 'bcryptjs';

/**
 * Database seeding script for demo data
 * Creates sample users, courses, chapters, and assignments
 * Run with: npm run seed
 */

async function seed() {
  try {
    console.log('🌱 Starting database seeding...\n');

    // 1. Create Admin User
    console.log('Creating admin user...');
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminResult = await db.query(
      `INSERT INTO users (email, password, full_name, role, is_approved)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['admin@lms.com', adminPassword, 'System Administrator', 'admin', true]
    );
    const adminId = adminResult.rows[0]?.id;
    console.log('✅ Admin user created: admin@lms.com / admin123\n');

    // 2. Create Sample Mentors
    console.log('Creating mentor users...');
    const mentorPassword = await bcrypt.hash('mentor123', 10);
    
    const mentor1Result = await db.query(
      `INSERT INTO users (email, password, full_name, role, is_approved)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['john.mentor@lms.com', mentorPassword, 'John Smith', 'mentor', true]
    );
    const mentor1Id = mentor1Result.rows[0]?.id;

    const mentor2Result = await db.query(
      `INSERT INTO users (email, password, full_name, role, is_approved)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['jane.mentor@lms.com', mentorPassword, 'Jane Doe', 'mentor', true]
    );
    const mentor2Id = mentor2Result.rows[0]?.id;

    // Pending mentor
    await db.query(
      `INSERT INTO users (email, password, full_name, role, is_approved)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
      ['pending.mentor@lms.com', mentorPassword, 'Pending Mentor', 'mentor', false]
    );
    console.log('✅ Mentors created:');
    console.log('   - john.mentor@lms.com / mentor123 (approved)');
    console.log('   - jane.mentor@lms.com / mentor123 (approved)');
    console.log('   - pending.mentor@lms.com / mentor123 (pending approval)\n');

    // 3. Create Sample Students
    console.log('Creating student users...');
    const studentPassword = await bcrypt.hash('student123', 10);
    
    const student1Result = await db.query(
      `INSERT INTO users (email, password, full_name, role, is_approved)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['alice@student.com', studentPassword, 'Alice Johnson', 'student', true]
    );
    const student1Id = student1Result.rows[0]?.id;

    await db.query(
      `INSERT INTO users (email, password, full_name, role, is_approved)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
      ['bob@student.com', studentPassword, 'Bob Williams', 'student', true]
    );

    await db.query(
      `INSERT INTO users (email, password, full_name, role, is_approved)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
      ['charlie@student.com', studentPassword, 'Charlie Brown', 'student', true]
    );
    console.log('✅ Students created:');
    console.log('   - alice@student.com / student123');
    console.log('   - bob@student.com / student123');
    console.log('   - charlie@student.com / student123\n');

    // 4. Create Sample Courses
    console.log('Creating courses...');
    
    const course1Result = await db.query(
      `INSERT INTO courses (title, description, mentor_id, duration)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [
        'Web Development Fundamentals',
        'Learn the basics of HTML, CSS, and JavaScript. Perfect for beginners starting their web development journey.',
        mentor1Id,
        '8 weeks'
      ]
    );
    const course1Id = course1Result.rows[0].id;

    const course2Result = await db.query(
      `INSERT INTO courses (title, description, mentor_id, duration)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [
        'React & Modern JavaScript',
        'Master React.js and modern JavaScript ES6+ features. Build real-world applications.',
        mentor1Id,
        '10 weeks'
      ]
    );
    const course2Id = course2Result.rows[0].id;

    const course3Result = await db.query(
      `INSERT INTO courses (title, description, mentor_id, duration)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [
        'Node.js Backend Development',
        'Build scalable backend applications with Node.js, Express, and PostgreSQL.',
        mentor2Id,
        '12 weeks'
      ]
    );
    const course3Id = course3Result.rows[0].id;

    const course4Result = await db.query(
      `INSERT INTO courses (title, description, mentor_id, duration)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [
        'Full-Stack Development Bootcamp',
        'Comprehensive full-stack development course covering frontend, backend, and deployment.',
        mentor2Id,
        '16 weeks'
      ]
    );
    const course4Id = course4Result.rows[0].id;

    console.log('✅ Courses created: 4 courses\n');

    // 5. Create Chapters for Course 1 (Web Dev Fundamentals)
    console.log('Creating chapters and assignments...');
    
    const chapter1Result = await db.query(
      `INSERT INTO chapters (course_id, title, content, "order")
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [
        course1Id,
        'Introduction to HTML',
        'HTML (HyperText Markup Language) is the standard markup language for creating web pages. Learn about elements, tags, and document structure.',
        1
      ]
    );
    const chapter1Id = chapter1Result.rows[0].id;

    const chapter2Result = await db.query(
      `INSERT INTO chapters (course_id, title, content, "order")
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [
        course1Id,
        'CSS Styling Basics',
        'CSS (Cascading Style Sheets) is used to style and layout web pages. Learn selectors, properties, and the box model.',
        2
      ]
    );
    const chapter2Id = chapter2Result.rows[0].id;

    const chapter3Result = await db.query(
      `INSERT INTO chapters (course_id, title, content, "order")
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [
        course1Id,
        'JavaScript Fundamentals',
        'JavaScript is the programming language of the web. Learn variables, functions, and DOM manipulation.',
        3
      ]
    );
    const chapter3Id = chapter3Result.rows[0].id;

    // 6. Create Assignments
    await db.query(
      `INSERT INTO assignments (chapter_id, title, description, due_date)
       VALUES ($1, $2, $3, $4)`,
      [
        chapter1Id,
        'Build Your First HTML Page',
        'Create a simple HTML page with headings, paragraphs, links, and images. Include proper document structure.',
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
      ]
    );

    await db.query(
      `INSERT INTO assignments (chapter_id, title, description, due_date)
       VALUES ($1, $2, $3, $4)`,
      [
        chapter2Id,
        'Style a Landing Page',
        'Create a responsive landing page using CSS. Apply colors, fonts, layout, and hover effects.',
        new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days from now
      ]
    );

    await db.query(
      `INSERT INTO assignments (chapter_id, title, description, due_date)
       VALUES ($1, $2, $3, $4)`,
      [
        chapter3Id,
        'Interactive Calculator',
        'Build a calculator using JavaScript. Implement basic arithmetic operations with a user interface.',
        new Date(Date.now() + 21 * 24 * 60 * 60 * 1000) // 21 days from now
      ]
    );

    // 7. Add more chapters to other courses
    await db.query(
      `INSERT INTO chapters (course_id, title, content, "order")
       VALUES 
       ($1, $2, $3, $4),
       ($1, $5, $6, $7)`,
      [
        course2Id,
        'React Components & Props',
        'Learn how to create reusable React components and pass data using props.',
        1,
        'State Management with Hooks',
        'Master useState and useEffect hooks for managing component state and side effects.',
        2
      ]
    );

    await db.query(
      `INSERT INTO chapters (course_id, title, content, "order")
       VALUES 
       ($1, $2, $3, $4),
       ($1, $5, $6, $7)`,
      [
        course3Id,
        'Express.js Basics',
        'Set up an Express server and create RESTful API endpoints.',
        1,
        'Database Integration',
        'Connect to PostgreSQL and perform CRUD operations.',
        2
      ]
    );

    console.log('✅ Chapters and assignments created\n');

    // 8. Enroll student in a course with progress
    if (student1Id && course1Id) {
      console.log('Creating sample enrollment and progress...');
      
      const progressResult = await db.query(
        `INSERT INTO progress (student_id, course_id, overall_progress)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [student1Id, course1Id, 33]
      );
      const progressId = progressResult.rows[0].id;

      // Mark first chapter as complete
      await db.query(
        `INSERT INTO chapter_progress (progress_id, chapter_id, completed, completed_at)
         VALUES ($1, $2, $3, $4)`,
        [progressId, chapter1Id, true, new Date()]
      );

      console.log('✅ Sample enrollment created\n');
    }

    console.log('🎉 Database seeding completed successfully!\n');
    console.log('📋 Summary:');
    console.log('   - 1 Admin user');
    console.log('   - 3 Mentor users (2 approved, 1 pending)');
    console.log('   - 3 Student users');
    console.log('   - 4 Courses');
    console.log('   - Multiple chapters and assignments');
    console.log('   - Sample enrollment with progress\n');
    console.log('🔐 Login Credentials:');
    console.log('   Admin:   admin@lms.com / admin123');
    console.log('   Mentor:  john.mentor@lms.com / mentor123');
    console.log('   Student: alice@student.com / student123\n');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await db.end();
  }
}

// Run the seed function
seed()
  .then(() => {
    console.log('✅ Seeding script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seeding script failed:', error);
    process.exit(1);
  });
