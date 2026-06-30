/**
 * @fileoverview Certification model - represents a Knowledge Learning certification obtained by a user
 * @module models/Certification
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Certification model - awarded when a user validates all lessons of a theme
 * Represents the "Knowledge Learning" certification for a given subject
 * @class Certification
 */
const Certification = sequelize.define('Certification', {
  /** @type {number} Unique identifier */
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  /** @type {number} Foreign key referencing the certified user */
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  /** @type {number} Foreign key referencing the theme for which the certification was awarded */
  theme_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  /** @type {Date} Date when the certification was obtained */
  obtained_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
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
  tableName: 'certifications',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'theme_id']
    }
  ]
});

module.exports = Certification;
