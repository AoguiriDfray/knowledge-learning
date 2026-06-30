/**
 * @fileoverview OrderItem model - individual items within an order
 * @module models/OrderItem
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * OrderItem model representing a single purchased item (cursus or lesson)
 * Stores a snapshot of the price at purchase time
 * @class OrderItem
 */
const OrderItem = sequelize.define('OrderItem', {
  /** @type {number} Unique identifier */
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  /** @type {number} Foreign key referencing the parent order */
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  /**
   * @type {string} Type of item purchased
   * @enum {string} 'cursus' | 'lesson'
   */
  item_type: {
    type: DataTypes.ENUM('cursus', 'lesson'),
    allowNull: false
  },
  /** @type {number} ID of the purchased cursus or lesson */
  item_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  /** @type {number} Price at time of purchase (snapshot) */
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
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
  tableName: 'order_items',
  timestamps: true,
  underscored: true
});

module.exports = OrderItem;
