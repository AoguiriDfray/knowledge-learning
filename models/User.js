/**
 * @fileoverview User model - represents platform users with authentication
 * @module models/User
 */

const { DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');
const sequelize = require('../config/database');

/** Number of salt rounds for bcrypt password hashing */
const SALT_ROUNDS = 12;

/**
 * User model with authentication and account activation
 * Passwords are automatically hashed before storage
 * @class User
 */
const User = sequelize.define('User', {
  /** @type {number} Unique identifier */
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  /** @type {string} User's first name */
  first_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 100]
    }
  },
  /** @type {string} User's last name */
  last_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 100]
    }
  },
  /** @type {string} Unique email address used for login */
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
      notEmpty: true
    }
  },
  /** @type {string} Hashed password (bcrypt) */
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  /** @type {boolean} Whether the account has been activated via email */
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false
  },
  /** @type {string|null} UUID token used for email activation */
  activation_token: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  /** @type {number} Foreign key referencing the user's role */
  role_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 2 // Default to 'client' role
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
  tableName: 'users',
  timestamps: true,
  underscored: true,
  hooks: {
    /**
     * Hash password before creating a user record
     * @param {User} user - The user instance being created
     */
    beforeCreate: async (user) => {
      if (user.password) {
        user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
      }
    },
    /**
     * Hash password before updating if it has been changed
     * @param {User} user - The user instance being updated
     */
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
      }
    }
  }
});

/**
 * Instance method to verify a plain-text password against the stored hash
 * @param {string} plainPassword - The plain-text password to verify
 * @returns {Promise<boolean>} True if the password matches
 */
User.prototype.verifyPassword = async function(plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

/**
 * Instance method to get the user's full name
 * @returns {string} Full name (first + last)
 */
User.prototype.getFullName = function() {
  return `${this.first_name} ${this.last_name}`;
};

module.exports = User;
