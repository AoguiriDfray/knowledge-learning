/**
 * @fileoverview Certification routes
 * @module routes/certification
 */

const express = require('express');
const router = express.Router();
const certificationController = require('../controllers/certificationController');
const { requireAuth } = require('../middleware/auth');

/** GET /certifications - List user's certifications */
router.get('/', requireAuth, certificationController.index.bind(certificationController));

module.exports = router;
