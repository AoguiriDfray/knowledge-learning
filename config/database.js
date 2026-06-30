/**
 * @fileoverview Database configuration using Sequelize ORM with SQLite
 * @module config/database
 */

const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

/**
 * Sequelize instance configured with SQLite database
 * Uses file-based SQLite for easy local development and testing
 * @type {Sequelize}
 */
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_PATH || path.join(__dirname, '..', 'database.sqlite'),
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true,
    underscored: true, // Use snake_case for column names
  }
});

module.exports = sequelize;
