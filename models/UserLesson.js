/**
 * @fileoverview UserLesson model - tracks user access to and validation of lessons
 * @module models/UserLesson
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * UserLesson model - junction table between users and lessons
 * Tracks both access rights (from purchase) and lesson completion
 * @class UserLesson
 */
const UserLesson = sequelize.define('UserLesson', {
  /** @type {number} Unique identifier */
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  /** @type {number} Foreign key referencing the user */
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  /** @type {number} Foreign key referencing the lesson */
  lesson_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  /** @type {boolean} Whether the user has validated (completed) this lesson */
  is_validated: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false
  },
  /** @type {Date|null} When the lesson was validated */
  validated_at: {
    type: DataTypes.DATE,
    allowNull: true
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
  tableName: 'user_lessons',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'lesson_id']
    }
  ]
});

module.exports = UserLesson;
