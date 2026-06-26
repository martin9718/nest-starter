/* eslint-disable */
'use strict';

const { randomUUID } = require('node:crypto');
const bcrypt = require('bcryptjs');

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@nest-starter.dev';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'admin1234';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

    await queryInterface.bulkInsert('users', [
      {
        id: randomUUID(),
        email: ADMIN_EMAIL,
        name: 'Admin',
        password_hash: passwordHash,
        role: 'admin',
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { email: ADMIN_EMAIL });
  },
};
