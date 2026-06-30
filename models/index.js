/**
 * @fileoverview Models index - sets up all associations between Sequelize models
 * @module models/index
 */

const sequelize = require('../config/database');
const Role = require('./Role');
const User = require('./User');
const Theme = require('./Theme');
const Cursus = require('./Cursus');
const Lesson = require('./Lesson');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const UserLesson = require('./UserLesson');
const UserCursus = require('./UserCursus');
const Certification = require('./Certification');

// ─── Associations ─────────────────────────────────────────────────────────────

// Role <-> User (one-to-many)
Role.hasMany(User, { foreignKey: 'role_id', as: 'users' });
User.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });

// Theme <-> Cursus (one-to-many)
Theme.hasMany(Cursus, { foreignKey: 'theme_id', as: 'cursus' });
Cursus.belongsTo(Theme, { foreignKey: 'theme_id', as: 'theme' });

// Cursus <-> Lesson (one-to-many)
Cursus.hasMany(Lesson, { foreignKey: 'cursus_id', as: 'lessons' });
Lesson.belongsTo(Cursus, { foreignKey: 'cursus_id', as: 'cursus' });

// User <-> Order (one-to-many)
User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Order <-> OrderItem (one-to-many)
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// User <-> Lesson (many-to-many through UserLesson)
User.belongsToMany(Lesson, {
  through: UserLesson,
  foreignKey: 'user_id',
  otherKey: 'lesson_id',
  as: 'lessons'
});
Lesson.belongsToMany(User, {
  through: UserLesson,
  foreignKey: 'lesson_id',
  otherKey: 'user_id',
  as: 'users'
});
User.hasMany(UserLesson, { foreignKey: 'user_id', as: 'userLessons' });
UserLesson.belongsTo(User, { foreignKey: 'user_id' });
Lesson.hasMany(UserLesson, { foreignKey: 'lesson_id', as: 'userLessons' });
UserLesson.belongsTo(Lesson, { foreignKey: 'lesson_id' });

// User <-> Cursus (many-to-many through UserCursus)
User.belongsToMany(Cursus, {
  through: UserCursus,
  foreignKey: 'user_id',
  otherKey: 'cursus_id',
  as: 'purchasedCursus'
});
Cursus.belongsToMany(User, {
  through: UserCursus,
  foreignKey: 'cursus_id',
  otherKey: 'user_id',
  as: 'enrolledUsers'
});
User.hasMany(UserCursus, { foreignKey: 'user_id', as: 'userCursus' });
UserCursus.belongsTo(User, { foreignKey: 'user_id' });
Cursus.hasMany(UserCursus, { foreignKey: 'cursus_id', as: 'userCursus' });
UserCursus.belongsTo(Cursus, { foreignKey: 'cursus_id' });

// User <-> Theme (many-to-many through Certification)
User.belongsToMany(Theme, {
  through: Certification,
  foreignKey: 'user_id',
  otherKey: 'theme_id',
  as: 'certifiedThemes'
});
Theme.belongsToMany(User, {
  through: Certification,
  foreignKey: 'theme_id',
  otherKey: 'user_id',
  as: 'certifiedUsers'
});
User.hasMany(Certification, { foreignKey: 'user_id', as: 'certifications' });
Certification.belongsTo(User, { foreignKey: 'user_id' });
Theme.hasMany(Certification, { foreignKey: 'theme_id', as: 'certifications' });
Certification.belongsTo(Theme, { foreignKey: 'theme_id' });

/**
 * Synchronize all models with the database
 * In production, use migrations instead of sync
 * @param {object} options - Sequelize sync options
 * @returns {Promise<void>}
 */
async function syncDatabase(options = {}) {
  await sequelize.sync(options);
}

module.exports = {
  sequelize,
  Role,
  User,
  Theme,
  Cursus,
  Lesson,
  Order,
  OrderItem,
  UserLesson,
  UserCursus,
  Certification,
  syncDatabase
};
