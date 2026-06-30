/**
 * @fileoverview Authentication routes
 * @module routes/auth
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { redirectIfAuthenticated } = require('../middleware/auth');

/** GET /auth/register - Show registration form */
router.get('/register', redirectIfAuthenticated, authController.showRegister.bind(authController));

/** POST /auth/register - Handle registration */
router.post('/register', redirectIfAuthenticated, authController.register.bind(authController));

/** GET /auth/activate/:token - Activate account via email link */
router.get('/activate/:token', authController.activateAccount.bind(authController));

/** GET /auth/login - Show login form */
router.get('/login', redirectIfAuthenticated, authController.showLogin.bind(authController));

/** POST /auth/login - Handle login */
router.post('/login', redirectIfAuthenticated, authController.login.bind(authController));

/** GET /auth/logout - Log out */
router.get('/logout', authController.logout.bind(authController));

module.exports = router;
