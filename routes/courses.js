/**
 * @fileoverview Course routes - learner dashboard, lesson access, and validation
 * @module routes/courses
 */

const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { requireAuth } = require('../middleware/auth');

/** GET /courses/dashboard - User learning dashboard */
router.get('/dashboard', requireAuth, courseController.dashboard.bind(courseController));

/** GET /courses/cursus/:id - View a purchased cursus */
router.get('/cursus/:id', requireAuth, courseController.showCursus.bind(courseController));

/** GET /courses/lesson/:id - View a purchased lesson */
router.get('/lesson/:id', requireAuth, courseController.showLesson.bind(courseController));

/** POST /courses/lesson/:id/validate - Validate a lesson */
router.post('/lesson/:id/validate', requireAuth, courseController.validateLesson.bind(courseController));

module.exports = router;
