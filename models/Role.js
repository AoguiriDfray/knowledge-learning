/**
 * @fileoverview Role model - defines user roles (admin, client)
 * @module models/Role
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Role model representing user permission levels
 * @class Role
 */
const Role = sequelize.define('Role', {
  /** @type {number} Unique identifier */
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  /** @type {string} Role name (admin, client) */
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true,
      len: [2, 50]
    }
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
  tableName: 'roles',
  timestamps: true,
  underscored: true
});

module.exports = Role;
