'use strict';
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const hashedPassword = await bcrypt.hash('password123', 10);
    const now = new Date();

    const users = [
      {
        id: uuidv4(),
        email: 'alice@example.com',
        password: hashedPassword,
        name: 'Alice Johnson',
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        email: 'bob@example.com',
        password: hashedPassword,
        name: 'Bob Smith',
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        email: 'charlie@example.com',
        password: hashedPassword,
        name: 'Charlie Brown',
        created_at: now,
        updated_at: now,
      },
    ];

    await queryInterface.bulkInsert('users', users, {});

    // Store user IDs for todos seeder
    return users;
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', null, {});
  },
};
