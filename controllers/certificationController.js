/**
 * @fileoverview Certification controller - displays user certifications
 * @module controllers/certificationController
 */

const { Certification, Theme, User } = require('../models');

/**
 * CertificationController class - manages the certification listing page
 * @class CertificationController
 */
class CertificationController {

  /**
   * Display all certifications obtained by the authenticated user
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async index(req, res) {
    const userId = req.session.userId;

    try {
      const certifications = await Certification.findAll({
        where: { user_id: userId },
        include: [{ model: Theme, as: undefined }],
        order: [['obtained_at', 'DESC']]
      });

      // Manually load theme for each certification
      const certificationsWithTheme = await Promise.all(
        certifications.map(async (cert) => {
          const theme = await Theme.findByPk(cert.theme_id);
          return { ...cert.toJSON(), theme };
        })
      );

      res.render('certification/index', {
        title: 'Mes certifications - Knowledge Learning',
        certifications: certificationsWithTheme,
        user: { id: userId, role: req.session.userRole, name: req.session.userName }
      });
    } catch (error) {
      console.error('Certification index error:', error);
      req.flash('error', 'Erreur lors du chargement de vos certifications.');
      res.redirect('/courses/dashboard');
    }
  }
}

module.exports = new CertificationController();
