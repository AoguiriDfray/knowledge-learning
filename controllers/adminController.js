/**
 * @fileoverview Admin controller - backoffice for managing users, content, and orders
 * @module controllers/adminController
 */

const { User, Role, Theme, Cursus, Lesson, Order, OrderItem, Certification } = require('../models');

/**
 * AdminController class - manages the admin backoffice
 * Only accessible by users with the 'admin' role
 * @class AdminController
 */
class AdminController {

  /**
   * Display the admin dashboard with summary statistics
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async dashboard(req, res) {
    try {
      const [userCount, orderCount, themeCount, cursusCount] = await Promise.all([
        User.count(),
        Order.count({ where: { status: 'completed' } }),
        Theme.count(),
        Cursus.count()
      ]);

      const recentOrders = await Order.findAll({
        include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] }],
        order: [['created_at', 'DESC']],
        limit: 5
      });

      res.render('admin/dashboard', {
        title: 'Administration - Knowledge Learning',
        stats: { userCount, orderCount, themeCount, cursusCount },
        recentOrders,
        user: { id: req.session.userId, role: req.session.userRole, name: req.session.userName }
      });
    } catch (error) {
      console.error('Admin dashboard error:', error);
      req.flash('error', 'Erreur lors du chargement du tableau de bord.');
      res.redirect('/');
    }
  }

  /**
   * List all registered users with their roles
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async listUsers(req, res) {
    try {
      const users = await User.findAll({
        include: [{ model: Role, as: 'role' }],
        order: [['created_at', 'DESC']],
        attributes: { exclude: ['password', 'activation_token'] }
      });

      res.render('admin/users', {
        title: 'Gestion des utilisateurs',
        users,
        user: { id: req.session.userId, role: req.session.userRole, name: req.session.userName }
      });
    } catch (error) {
      console.error('Admin list users error:', error);
      req.flash('error', 'Erreur lors du chargement des utilisateurs.');
      res.redirect('/admin/dashboard');
    }
  }

  /**
   * List all orders with user information
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async listOrders(req, res) {
    try {
      const orders = await Order.findAll({
        include: [
          { model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] },
          { model: OrderItem, as: 'items' }
        ],
        order: [['created_at', 'DESC']]
      });

      res.render('admin/orders', {
        title: 'Gestion des commandes',
        orders,
        user: { id: req.session.userId, role: req.session.userRole, name: req.session.userName }
      });
    } catch (error) {
      console.error('Admin list orders error:', error);
      req.flash('error', 'Erreur lors du chargement des commandes.');
      res.redirect('/admin/dashboard');
    }
  }

  /**
   * Toggle a user's active status (activate/deactivate)
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async toggleUserStatus(req, res) {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        req.flash('error', 'Utilisateur introuvable.');
        return res.redirect('/admin/users');
      }

      await user.update({
        is_active: !user.is_active,
        updated_by: String(req.session.userId)
      });

      req.flash('success', `Utilisateur ${user.is_active ? 'activé' : 'désactivé'} avec succès.`);
      res.redirect('/admin/users');
    } catch (error) {
      console.error('Toggle user error:', error);
      req.flash('error', 'Erreur lors de la modification de l\'utilisateur.');
      res.redirect('/admin/users');
    }
  }

  /**
   * List all content (themes, cursus, lessons)
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async listContent(req, res) {
    try {
      const themes = await Theme.findAll({
        include: [{
          model: Cursus,
          as: 'cursus',
          include: [{ model: Lesson, as: 'lessons' }]
        }],
        order: [['name', 'ASC']]
      });

      res.render('admin/content', {
        title: 'Gestion du contenu',
        themes,
        user: { id: req.session.userId, role: req.session.userRole, name: req.session.userName }
      });
    } catch (error) {
      console.error('Admin list content error:', error);
      req.flash('error', 'Erreur lors du chargement du contenu.');
      res.redirect('/admin/dashboard');
    }
  }
}

module.exports = new AdminController();
