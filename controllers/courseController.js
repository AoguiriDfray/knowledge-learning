/**
 * @fileoverview Course controller - handles access to and validation of purchased lessons/cursus
 * @module controllers/courseController
 */

const {
  Cursus, Lesson, Theme, UserLesson, UserCursus, Certification, User
} = require('../models');

/**
 * CourseController class - manages the learner experience for purchased content
 * Handles lesson display, validation, and automatic cursus/certification logic
 * @class CourseController
 */
class CourseController {

  /**
   * Display the user's dashboard with all purchased cursus and lessons
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async dashboard(req, res) {
    const userId = req.session.userId;

    try {
      // Fetch all cursus the user has access to
      const userCursus = await UserCursus.findAll({
        where: { user_id: userId },
        include: [{
          model: Cursus,
          include: [
            { model: Theme, as: 'theme' },
            { model: Lesson, as: 'lessons' }
          ]
        }]
      });

      // Fetch individual lessons purchased (not part of a cursus purchase)
      const userLessons = await UserLesson.findAll({
        where: { user_id: userId },
        include: [{ model: Lesson, include: [{ model: Cursus, as: 'cursus' }] }]
      });

      res.render('courses/dashboard', {
        title: 'Mon espace - Knowledge Learning',
        userCursus,
        userLessons,
        user: { id: userId, role: req.session.userRole, name: req.session.userName }
      });
    } catch (error) {
      console.error('Dashboard error:', error);
      req.flash('error', 'Erreur lors du chargement de votre espace.');
      res.redirect('/shop');
    }
  }

  /**
   * Display a purchased cursus with its lessons and progress
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async showCursus(req, res) {
    const userId = req.session.userId;
    const cursusId = req.params.id;

    try {
      // Verify user has access to this cursus
      const userCursus = await UserCursus.findOne({
        where: { user_id: userId, cursus_id: cursusId }
      });

      if (!userCursus) {
        req.flash('error', 'Vous n\'avez pas accès à ce cursus. Achetez-le d\'abord.');
        return res.redirect(`/shop/cursus/${cursusId}`);
      }

      const cursus = await Cursus.findByPk(cursusId, {
        include: [
          { model: Theme, as: 'theme' },
          { model: Lesson, as: 'lessons', order: [['lesson_order', 'ASC']] }
        ]
      });

      // Get user validation status for each lesson
      const userLessons = await UserLesson.findAll({
        where: { user_id: userId },
        include: [{ model: Lesson }]
      });

      const validatedLessonIds = userLessons
        .filter(ul => ul.is_validated)
        .map(ul => ul.lesson_id);

      res.render('courses/cursus', {
        title: `${cursus.title} - Mon espace`,
        cursus,
        userCursus,
        validatedLessonIds,
        user: { id: userId, role: req.session.userRole, name: req.session.userName }
      });
    } catch (error) {
      console.error('Show cursus error:', error);
      req.flash('error', 'Erreur lors du chargement du cursus.');
      res.redirect('/courses/dashboard');
    }
  }

  /**
   * Display a purchased lesson page
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async showLesson(req, res) {
    const userId = req.session.userId;
    const lessonId = req.params.id;

    try {
      // Verify user has access to this lesson
      const userLesson = await UserLesson.findOne({
        where: { user_id: userId, lesson_id: lessonId }
      });

      if (!userLesson) {
        req.flash('error', 'Vous n\'avez pas accès à cette leçon. Achetez-la d\'abord.');
        return res.redirect(`/shop/lesson/${lessonId}`);
      }

      const lesson = await Lesson.findByPk(lessonId, {
        include: [{
          model: Cursus,
          as: 'cursus',
          include: [
            { model: Theme, as: 'theme' },
            { model: Lesson, as: 'lessons', order: [['lesson_order', 'ASC']] }
          ]
        }]
      });

      res.render('courses/lesson', {
        title: `${lesson.title} - Mon espace`,
        lesson,
        userLesson,
        csrfToken: req.csrfToken ? req.csrfToken() : '',
        user: { id: userId, role: req.session.userRole, name: req.session.userName }
      });
    } catch (error) {
      console.error('Show lesson error:', error);
      req.flash('error', 'Erreur lors du chargement de la leçon.');
      res.redirect('/courses/dashboard');
    }
  }

  /**
   * Validate a lesson for the current user
   * Automatically validates the cursus if all lessons are done
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async validateLesson(req, res) {
    const userId = req.session.userId;
    const lessonId = req.params.id;

    try {
      const userLesson = await UserLesson.findOne({
        where: { user_id: userId, lesson_id: lessonId }
      });

      if (!userLesson) {
        req.flash('error', 'Accès non autorisé à cette leçon.');
        return res.redirect('/courses/dashboard');
      }

      // Mark lesson as validated
      await userLesson.update({
        is_validated: true,
        validated_at: new Date(),
        updated_by: String(userId)
      });

      // Check if all lessons in the cursus are now validated
      const lesson = await Lesson.findByPk(lessonId);
      const cursusId = lesson.cursus_id;

      const userCursus = await UserCursus.findOne({
        where: { user_id: userId, cursus_id: cursusId }
      });

      if (userCursus && !userCursus.is_validated) {
        // Get all lessons in this cursus
        const allLessons = await Lesson.findAll({ where: { cursus_id: cursusId } });
        const allLessonIds = allLessons.map(l => l.id);

        // Check if user has validated all lessons
        const validatedLessons = await UserLesson.findAll({
          where: { user_id: userId, lesson_id: allLessonIds, is_validated: true }
        });

        if (validatedLessons.length === allLessons.length) {
          // All lessons validated - mark cursus as validated
          await userCursus.update({
            is_validated: true,
            validated_at: new Date(),
            updated_by: String(userId)
          });

          req.flash('success', `Félicitations ! Vous avez validé toutes les leçons du cursus !`);

          // Check for theme certification
          await this._checkAndAwardCertification(userId, cursusId);
        } else {
          req.flash('success', 'Leçon validée !');
        }
      } else {
        req.flash('success', 'Leçon validée !');
      }

      res.redirect(`/courses/lesson/${lessonId}`);

    } catch (error) {
      console.error('Validate lesson error:', error);
      req.flash('error', 'Erreur lors de la validation de la leçon.');
      res.redirect('/courses/dashboard');
    }
  }

  /**
   * Check if a user has earned a theme certification after completing a cursus
   * Awards certification if all cursus in the theme are validated
   * @param {number} userId - The user's ID
   * @param {number} cursusId - The cursus just validated
   * @returns {Promise<void>}
   * @private
   */
  async _checkAndAwardCertification(userId, cursusId) {
    try {
      const cursus = await Cursus.findByPk(cursusId);
      const themeId = cursus.theme_id;

      // Get all cursus in this theme
      const allThemeCursus = await Cursus.findAll({ where: { theme_id: themeId } });
      const allCursusIds = allThemeCursus.map(c => c.id);

      // Check if user has access to AND validated all cursus in the theme
      const validatedCursus = await UserCursus.findAll({
        where: { user_id: userId, cursus_id: allCursusIds, is_validated: true }
      });

      if (validatedCursus.length === allThemeCursus.length) {
        // Award certification
        const [cert, created] = await Certification.findOrCreate({
          where: { user_id: userId, theme_id: themeId },
          defaults: {
            obtained_at: new Date(),
            created_by: String(userId),
            updated_by: String(userId)
          }
        });

        if (created) {
          console.log(`Certification awarded to user ${userId} for theme ${themeId}`);
        }
      }
    } catch (error) {
      console.error('Check certification error:', error);
    }
  }
}

module.exports = new CourseController();
