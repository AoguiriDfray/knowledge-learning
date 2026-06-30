/**
 * @fileoverview Payment controller - handles Stripe sandbox purchase flow
 * @module controllers/paymentController
 */

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');
const { Order, OrderItem, UserLesson, UserCursus, Cursus, Lesson } = require('../models');

/**
 * PaymentController class - manages the e-commerce purchase flow
 * Uses Stripe in sandbox/test mode to simulate real payments
 * @class PaymentController
 */
class PaymentController {

  /**
   * Create a Stripe payment intent and return the client secret for front-end
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async createPaymentIntent(req, res) {
    const { item_type, item_id } = req.body;
    const userId = req.session.userId;

    try {
      let item, amount, description;

      if (item_type === 'cursus') {
        item = await Cursus.findByPk(item_id);
        description = `Cursus: ${item.title}`;
      } else if (item_type === 'lesson') {
        item = await Lesson.findByPk(item_id);
        description = `Leçon: ${item.title}`;
      } else {
        return res.status(400).json({ error: 'Type d\'article invalide.' });
      }

      if (!item) {
        return res.status(404).json({ error: 'Article introuvable.' });
      }

      // Amount in cents for Stripe
      amount = Math.round(parseFloat(item.price) * 100);

      let clientSecret = 'pi_test_sandbox_' + Date.now();

      // Try real Stripe if key is available
      if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.startsWith('sk_test_5')) {
        try {
          const paymentIntent = await stripe.paymentIntents.create({
            amount,
            currency: 'eur',
            description,
            metadata: { userId: String(userId), item_type, item_id: String(item_id) }
          });
          clientSecret = paymentIntent.client_secret;
        } catch (stripeError) {
          console.warn('Stripe not configured, using sandbox simulation:', stripeError.message);
        }
      }

      res.json({ clientSecret, amount, description });

    } catch (error) {
      console.error('Payment intent error:', error);
      res.status(500).json({ error: 'Erreur lors de la création du paiement.' });
    }
  }

  /**
   * Process a successful payment - grant access to purchased content
   * Creates order record and grants user access to lesson/cursus
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async processPayment(req, res) {
    const { item_type, item_id, payment_intent_id } = req.body;
    const userId = req.session.userId;

    try {
      let item, price;

      if (item_type === 'cursus') {
        item = await Cursus.findByPk(item_id, {
          include: [{ model: Lesson, as: 'lessons' }]
        });
        price = item.price;
      } else if (item_type === 'lesson') {
        item = await Lesson.findByPk(item_id);
        price = item.price;
      } else {
        req.flash('error', 'Type d\'article invalide.');
        return res.redirect('/shop');
      }

      if (!item) {
        req.flash('error', 'Article introuvable.');
        return res.redirect('/shop');
      }

      // Create the order record
      const order = await Order.create({
        user_id: userId,
        total: price,
        status: 'completed',
        stripe_payment_id: payment_intent_id || `sandbox_${Date.now()}`,
        created_by: String(userId),
        updated_by: String(userId)
      });

      // Create order item
      await OrderItem.create({
        order_id: order.id,
        item_type,
        item_id,
        price,
        created_by: String(userId),
        updated_by: String(userId)
      });

      // Grant access to content based on purchase type
      if (item_type === 'cursus') {
        // Grant access to the cursus
        await UserCursus.findOrCreate({
          where: { user_id: userId, cursus_id: item_id },
          defaults: {
            is_validated: false,
            created_by: String(userId),
            updated_by: String(userId)
          }
        });

        // Also grant access to all lessons in the cursus
        for (const lesson of item.lessons) {
          await UserLesson.findOrCreate({
            where: { user_id: userId, lesson_id: lesson.id },
            defaults: {
              is_validated: false,
              created_by: String(userId),
              updated_by: String(userId)
            }
          });
        }

        req.flash('success', `Cursus "${item.title}" acheté avec succès ! Accédez-y dans votre espace.`);
        return res.redirect(`/courses/cursus/${item_id}`);

      } else if (item_type === 'lesson') {
        // Grant access to the single lesson
        await UserLesson.findOrCreate({
          where: { user_id: userId, lesson_id: item_id },
          defaults: {
            is_validated: false,
            created_by: String(userId),
            updated_by: String(userId)
          }
        });

        req.flash('success', `Leçon "${item.title}" achetée avec succès !`);
        return res.redirect(`/courses/lesson/${item_id}`);
      }

    } catch (error) {
      console.error('Process payment error:', error);
      req.flash('error', 'Erreur lors du traitement du paiement.');
      res.redirect('/shop');
    }
  }
}

module.exports = new PaymentController();
