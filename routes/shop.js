/**
 * @fileoverview Shop routes - public catalog and product pages
 * @module routes/shop
 */

const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shopController');

/** GET /shop - Shop homepage with all themes and cursus */
router.get('/', shopController.index.bind(shopController));

/** GET /shop/cursus/:id - Cursus detail page */
router.get('/cursus/:id', shopController.showCursus.bind(shopController));

/** GET /shop/lesson/:id - Lesson detail page */
router.get('/lesson/:id', shopController.showLesson.bind(shopController));

module.exports = router;
