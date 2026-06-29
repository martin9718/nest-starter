/* eslint-disable */
'use strict';

const { randomUUID } = require('node:crypto');
const { QueryTypes } = require('sequelize');

const ROLE_NAME = 'user-manager';
const ROLE_PERMISSIONS = ['users:read', 'users:write'];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const roleId = randomUUID();

    await queryInterface.bulkInsert('roles', [
      {
        id: roleId,
        name: ROLE_NAME,
        display_name: 'Gestor de Usuarios',
        description: 'Full access to the users module',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);

    // Resolve the catalog codes to permission ids (seeded by the admin seeder).
    const permissions = await queryInterface.sequelize.query(
      'SELECT id FROM permissions WHERE code IN (:codes)',
      { replacements: { codes: ROLE_PERMISSIONS }, type: QueryTypes.SELECT },
    );

    await queryInterface.bulkInsert(
      'role_permissions',
      permissions.map((permission) => ({
        role_id: roleId,
        permission_id: permission.id,
        granted_at: now,
      })),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('roles', { name: ROLE_NAME });
  },
};
