/**
 * @fileoverview UserCursus model - tracks user access to and validation of cursus
 * @module models/UserCursus
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * UserCursus model - junction table between users and cursus
 * Tracks both access rights (from purchase) and cursus completion
 * A cursus is automatically validated when all its lessons are validated
 * @class UserCursus
 */
const UserCursus = sequelize.define('UserCursus', {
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
  /** @type {number} Foreign key referencing the cursus */
  cursus_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  /** @type {boolean} Whether the user has validated all lessons in this cursus */
  is_validated: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false
  },
  /** @type {Date|null} When the cursus was validated (all lessons completed) */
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
  tableName: 'user_cursus',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'cursus_id']
    }
  ]
});

module.exports = UserCursus;
