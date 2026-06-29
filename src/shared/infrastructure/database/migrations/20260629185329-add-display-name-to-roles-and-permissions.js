/* eslint-disable */
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('roles', 'display_name', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('permissions', 'display_name', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('roles', 'display_name');
    await queryInterface.removeColumn('permissions', 'display_name');
  },
};
