/**
 * @fileoverview Theme model - top-level content category (Musique, Informatique, etc.)
 * @module models/Theme
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Theme model representing the highest abstraction level of content
 * A theme contains one or more cursus
 * @class Theme
 */
const Theme = sequelize.define('Theme', {
  /** @type {number} Unique identifier */
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  /** @type {string} Theme name (e.g., Musique, Informatique) */
  name: {
    type: DataTypes.STRING(150),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true,
      len: [2, 150]
    }
  },
  /** @type {string|null} Short description of the theme */
  description: {
    type: DataTypes.TEXT,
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
  tableName: 'themes',
  timestamps: true,
  underscored: true
});

module.exports = Theme;
