/**
 * @fileoverview Lesson model - an individual lesson within a cursus
 * @module models/Lesson
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Lesson model representing a single lesson in a cursus
 * Each lesson has a title, content (lorem ipsum for beta), video URL, and price
 * @class Lesson
 */
const Lesson = sequelize.define('Lesson', {
  /** @type {number} Unique identifier */
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  /** @type {number} Foreign key referencing the parent cursus */
  cursus_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  /** @type {string} Lesson title */
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [3, 255]
    }
  },
  /** @type {string} Lesson content (lorem ipsum for beta version) */
  content: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
    incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation
    ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit
    in voluptate velit esse cillum dolore eu fugat nulla pariatur. Excepteur sint occaecat cupidatat
    non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.`
  },
  /** @type {string|null} URL of the lesson video */
  video_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  /** @type {number} Individual lesson price in euros */
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  /** @type {number} Display order within the cursus */
  lesson_order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  /** @type {string|null} ID of the user who created this record */
  created_by: {
    type: DataTypes.STRING,
    allowNull: true
  },
  /** @type {string|null} ID of the user who last updated this record */
  updated_by: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'lessons',
  timestamps: true,
  underscored: true
});

module.exports = Lesson;
