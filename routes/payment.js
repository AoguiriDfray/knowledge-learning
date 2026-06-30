/**
 * @fileoverview Payment routes - Stripe sandbox purchase flow
 * @module routes/payment
 */

const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { requireAuth } = require('../middleware/auth');

/** POST /payment/create-intent - Create Stripe payment intent */
router.post('/create-intent', requireAuth, paymentController.createPaymentIntent.bind(paymentController));

/** POST /payment/process - Process successful payment, grant access */
router.post('/process', requireAuth, paymentController.processPayment.bind(paymentController));

module.exports = router;
