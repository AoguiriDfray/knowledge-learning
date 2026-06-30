/**
 * @fileoverview Admin routes - backoffice restricted to admin role
 * @module routes/admin
 */

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAdmin } = require('../middleware/auth');

// Apply admin middleware to all admin routes
router.use(requireAdmin);

/** GET /admin/dashboard - Admin dashboard */
router.get('/dashboard', adminController.dashboard.bind(adminController));

/** GET /admin/users - List all users */
router.get('/users', adminController.listUsers.bind(adminController));

/** POST /admin/users/:id/toggle - Toggle user active status */
router.post('/users/:id/toggle', adminController.toggleUserStatus.bind(adminController));

/** GET /admin/orders - List all orders */
router.get('/orders', adminController.listOrders.bind(adminController));

/** GET /admin/content - List all content */
router.get('/content', adminController.listContent.bind(adminController));

module.exports = router;
