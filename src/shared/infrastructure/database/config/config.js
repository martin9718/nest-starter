/* eslint-disable */
// Standalone config for sequelize-cli (runs outside the Nest app, reads .env directly).
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../../../../../.env') });

const base = {
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  dialect: 'postgres',
  seederStorage: 'sequelize',
  dialectOptions:
    process.env.DB_SSL === 'true'
      ? { ssl: { require: true, rejectUnauthorized: false } }
      : {},
};

module.exports = {
  development: base,
  test: base,
  production: base,
};
