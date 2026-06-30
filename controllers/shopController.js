/**
 * @fileoverview Shop controller - displays themes, cursus, and lessons for purchase
 * @module controllers/shopController
 */

const { Theme, Cursus, Lesson, UserLesson, UserCursus } = require('../models');

/**
 * ShopController class - manages the public-facing shop pages
 * @class ShopController
 */
class ShopController {

  /**
   * Display the shop homepage with all available themes and cursus
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async index(req, res) {
    try {
      const themes = await Theme.findAll({
        include: [{
          model: Cursus,
          as: 'cursus',
          include: [{ model: Lesson, as: 'lessons' }]
        }],
        order: [['name', 'ASC'], [{ model: Cursus, as: 'cursus' }, 'title', 'ASC']]
      });

      res.render('shop/index', {
        title: 'Boutique - Knowledge Learning',
        themes,
        user: req.session.userId ? { id: req.session.userId, role: req.session.userRole, name: req.session.userName } : null
      });
    } catch (error) {
      console.error('Shop index error:', error);
      req.flash('error', 'Erreur lors du chargement de la boutique.');
      res.redirect('/');
    }
  }

  /**
   * Display the detail page for a specific cursus
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async showCursus(req, res) {
    try {
      const cursus = await Cursus.findByPk(req.params.id, {
        include: [
          { model: Theme, as: 'theme' },
          { model: Lesson, as: 'lessons', order: [['lesson_order', 'ASC']] }
        ]
      });

      if (!cursus) {
        req.flash('error', 'Cursus introuvable.');
        return res.redirect('/shop');
      }

      // Check if user already purchased this cursus
      let alreadyPurchased = false;
      if (req.session.userId) {
        const userCursus = await UserCursus.findOne({
          where: { user_id: req.session.userId, cursus_id: cursus.id }
        });
        alreadyPurchased = !!userCursus;
      }

      res.render('shop/cursus', {
        title: `${cursus.title} - Boutique`,
        cursus,
        alreadyPurchased,
        stripePublicKey: process.env.STRIPE_PUBLIC_KEY,
        user: req.session.userId ? { id: req.session.userId, role: req.session.userRole, name: req.session.userName } : null,
        csrfToken: req.csrfToken ? req.csrfToken() : ''
      });
    } catch (error) {
      console.error('Shop cursus error:', error);
      req.flash('error', 'Erreur lors du chargement du cursus.');
      res.redirect('/shop');
    }
  }

  /**
   * Display the detail page for a specific lesson
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async showLesson(req, res) {
    try {
      const lesson = await Lesson.findByPk(req.params.id, {
        include: [{ model: Cursus, as: 'cursus', include: [{ model: Theme, as: 'theme' }] }]
      });

      if (!lesson) {
        req.flash('error', 'Leçon introuvable.');
        return res.redirect('/shop');
      }

      // Check if user already purchased this lesson
      let alreadyPurchased = false;
      if (req.session.userId) {
        const userLesson = await UserLesson.findOne({
          where: { user_id: req.session.userId, lesson_id: lesson.id }
        });
        alreadyPurchased = !!userLesson;
      }

      res.render('shop/lesson', {
        title: `${lesson.title} - Boutique`,
        lesson,
        alreadyPurchased,
        stripePublicKey: process.env.STRIPE_PUBLIC_KEY,
        user: req.session.userId ? { id: req.session.userId, role: req.session.userRole, name: req.session.userName } : null,
        csrfToken: req.csrfToken ? req.csrfToken() : ''
      });
    } catch (error) {
      console.error('Shop lesson error:', error);
      req.flash('error', 'Erreur lors du chargement de la leçon.');
      res.redirect('/shop');
    }
  }
}

module.exports = new ShopController();
