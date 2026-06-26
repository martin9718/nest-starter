/* eslint-disable */
'use strict';

const { randomUUID } = require('node:crypto');

const ROLE_NAME = 'user-manager';
const ROLE_PERMISSIONS = ['users:read', 'users:write'];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert('roles', [
      {
        id: randomUUID(),
        name: ROLE_NAME,
        description: 'Full access to the users module',
        permissions: ROLE_PERMISSIONS,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('roles', { name: ROLE_NAME });
  },
};
