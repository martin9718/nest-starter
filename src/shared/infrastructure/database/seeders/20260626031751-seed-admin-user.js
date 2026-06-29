/* eslint-disable */
'use strict';

const { randomUUID } = require('node:crypto');
const bcrypt = require('bcryptjs');

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@nest-starter.dev';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'admin1234';

const SUPER_ADMIN_ROLE = 'super-admin';

// Mirror of the in-code PERMISSIONS catalog
// (src/shared/infrastructure/auth/permissions/permissions.constants.ts).
// Seeders run as plain JS (no TS import) — keep this list in sync with it.
const PERMISSIONS = [
  { code: 'users:read', displayName: 'Ver usuarios' },
  { code: 'users:write', displayName: 'Gestionar usuarios' },
  { code: 'roles:read', displayName: 'Ver roles' },
  { code: 'roles:write', displayName: 'Gestionar roles' },
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // 1. Seed the permissions table (mirror of the in-code catalog).
    const permissions = PERMISSIONS.map((permission) => ({
      id: randomUUID(),
      code: permission.code,
      display_name: permission.displayName,
      description: null,
      created_at: now,
      updated_at: now,
    }));
    await queryInterface.bulkInsert('permissions', permissions);

    // 2. super-admin role holding EVERY permission.
    const roleId = randomUUID();
    await queryInterface.bulkInsert('roles', [
      {
        id: roleId,
        name: SUPER_ADMIN_ROLE,
        display_name: 'Super Administrador',
        description: 'Full access to every permission',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);
    await queryInterface.bulkInsert(
      'role_permissions',
      permissions.map((permission) => ({
        role_id: roleId,
        permission_id: permission.id,
        granted_at: now,
      })),
    );

    // 3. Admin user. `role: 'admin'` is only a label; the power comes from the
    // super-admin role assigned below (no guard bypass).
    const userId = randomUUID();
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await queryInterface.bulkInsert('users', [
      {
        id: userId,
        email: ADMIN_EMAIL,
        name: 'Admin',
        password_hash: passwordHash,
        role: 'admin',
        created_at: now,
        updated_at: now,
      },
    ]);

    // 4. Assign the super-admin role to the admin user.
    await queryInterface.bulkInsert('user_roles', [
      { user_id: userId, role_id: roleId, granted_at: now },
    ]);
  },

  async down(queryInterface) {
    // FKs are ON DELETE CASCADE, so deleting the user/role/permissions also
    // clears user_roles and role_permissions.
    await queryInterface.bulkDelete('users', { email: ADMIN_EMAIL });
    await queryInterface.bulkDelete('roles', { name: SUPER_ADMIN_ROLE });
    await queryInterface.bulkDelete('permissions', {});
  },
};
