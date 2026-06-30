/**
 * @fileoverview Cursus model - a training course belonging to a theme
 * @module models/Cursus
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Cursus model representing a complete training course
 * A cursus belongs to a theme and contains multiple lessons
 * @class Cursus
 */
const Cursus = sequelize.define('Cursus', {
  /** @type {number} Unique identifier */
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  /** @type {number} Foreign key referencing the parent theme */
  theme_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  /** @type {string} Cursus title */
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [3, 255]
    }
  },
  /** @type {number} Price of the complete cursus in euros */
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  /** @type {string|null} Short description of the cursus */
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
  tableName: 'cursus',
  timestamps: true,
  underscored: true
});

module.exports = Cursus;
