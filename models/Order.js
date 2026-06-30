/**
 * @fileoverview Order model - represents a purchase transaction
 * @module models/Order
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Order model representing a completed or pending purchase
 * Linked to Stripe payment for sandbox e-commerce functionality
 * @class Order
 */
const Order = sequelize.define('Order', {
  /** @type {number} Unique identifier */
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  /** @type {number} Foreign key referencing the purchasing user */
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  /** @type {number} Total amount paid in euros */
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  /**
   * @type {string} Order status
   * @enum {string} 'pending' | 'completed' | 'failed' | 'refunded'
   */
  status: {
    type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'),
    defaultValue: 'pending',
    allowNull: false
  },
  /** @type {string|null} Stripe payment intent or charge ID for reference */
  stripe_payment_id: {
    type: DataTypes.STRING(255),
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
  tableName: 'orders',
  timestamps: true,
  underscored: true
});

module.exports = Order;
