'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Get user IDs from the database
    const users = await queryInterface.sequelize.query(
      `SELECT id FROM users ORDER BY created_at LIMIT 3;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (users.length === 0) {
      console.error('No users found. Please run user seeder first.');
      return;
    }

    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(now);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    const statuses = ['pending', 'in_progress', 'completed'];
    const priorities = ['low', 'medium', 'high'];

    const todos = [
      // Alice's todos (user 0)
      {
        id: uuidv4(),
        title: 'Complete project documentation',
        description: 'Write comprehensive documentation for the new API endpoints',
        status: 'in_progress',
        priority: 'high',
        due_date: tomorrow,
        user_id: users[0].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Review pull requests',
        description: 'Review and approve pending pull requests from team members',
        status: 'pending',
        priority: 'medium',
        due_date: tomorrow,
        user_id: users[0].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Update dependencies',
        description: 'Update npm packages to their latest versions',
        status: 'pending',
        priority: 'low',
        due_date: nextWeek,
        user_id: users[0].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Fix authentication bug',
        description: 'Resolve the issue with JWT token expiration',
        status: 'completed',
        priority: 'high',
        due_date: yesterday,
        user_id: users[0].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Prepare for team meeting',
        description: 'Create agenda and slides for weekly team meeting',
        status: 'in_progress',
        priority: 'medium',
        due_date: tomorrow,
        user_id: users[0].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Optimize database queries',
        description: 'Identify and optimize slow database queries',
        status: 'pending',
        priority: 'high',
        due_date: nextWeek,
        user_id: users[0].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Write unit tests',
        description: 'Increase test coverage for authentication module',
        status: 'in_progress',
        priority: 'medium',
        due_date: nextWeek,
        user_id: users[0].id,
        created_at: now,
        updated_at: now,
      },

      // Bob's todos (user 1)
      {
        id: uuidv4(),
        title: 'Design new landing page',
        description: 'Create mockups for the new landing page design',
        status: 'in_progress',
        priority: 'high',
        due_date: tomorrow,
        user_id: users[1].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Implement dark mode',
        description: 'Add dark mode support to the application',
        status: 'pending',
        priority: 'medium',
        due_date: nextWeek,
        user_id: users[1].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Setup CI/CD pipeline',
        description: 'Configure GitHub Actions for automated testing and deployment',
        status: 'completed',
        priority: 'high',
        due_date: yesterday,
        user_id: users[1].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Refactor component structure',
        description: 'Reorganize React components for better maintainability',
        status: 'pending',
        priority: 'low',
        due_date: nextWeek,
        user_id: users[1].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Add error boundary',
        description: 'Implement error boundary for better error handling',
        status: 'in_progress',
        priority: 'medium',
        due_date: tomorrow,
        user_id: users[1].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Performance optimization',
        description: 'Optimize bundle size and reduce initial load time',
        status: 'pending',
        priority: 'high',
        due_date: nextWeek,
        user_id: users[1].id,
        created_at: now,
        updated_at: now,
      },

      // Charlie's todos (user 2)
      {
        id: uuidv4(),
        title: 'Database backup setup',
        description: 'Configure automated daily database backups',
        status: 'completed',
        priority: 'high',
        due_date: yesterday,
        user_id: users[2].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Security audit',
        description: 'Perform security audit and fix vulnerabilities',
        status: 'in_progress',
        priority: 'high',
        due_date: tomorrow,
        user_id: users[2].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Update API documentation',
        description: 'Update Swagger documentation with new endpoints',
        status: 'pending',
        priority: 'medium',
        due_date: nextWeek,
        user_id: users[2].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Monitor application logs',
        description: 'Review and analyze application logs for errors',
        status: 'pending',
        priority: 'low',
        due_date: nextWeek,
        user_id: users[2].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Implement rate limiting',
        description: 'Add rate limiting to prevent API abuse',
        status: 'completed',
        priority: 'high',
        due_date: yesterday,
        user_id: users[2].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Setup monitoring dashboard',
        description: 'Configure Grafana dashboard for application monitoring',
        status: 'in_progress',
        priority: 'medium',
        due_date: nextWeek,
        user_id: users[2].id,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        title: 'Write deployment guide',
        description: 'Create step-by-step deployment guide for production',
        status: 'pending',
        priority: 'low',
        due_date: nextWeek,
        user_id: users[2].id,
        created_at: now,
        updated_at: now,
      },
    ];

    await queryInterface.bulkInsert('todos', todos, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('todos', null, {});
  },
};
