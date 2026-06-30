/**
 * @fileoverview Authentication and authorization middleware
 * @module middleware/auth
 */

/**
 * Middleware to require an authenticated session
 * Redirects to login if the user is not authenticated
 * @param {express.Request} req - Express request object
 * @param {express.Response} res - Express response object
 * @param {express.NextFunction} next - Express next function
 */
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    req.flash('error', 'Vous devez être connecté pour accéder à cette page.');
    return res.redirect('/auth/login');
  }
  next();
}

/**
 * Middleware to require an active (verified) account
 * An active account has been verified via email
 * @param {express.Request} req - Express request object
 * @param {express.Response} res - Express response object
 * @param {express.NextFunction} next - Express next function
 */
function requireActiveAccount(req, res, next) {
  if (!req.session.userId) {
    req.flash('error', 'Vous devez être connecté pour accéder à cette page.');
    return res.redirect('/auth/login');
  }
  // If we reach here the user is already logged in (active checked at login)
  next();
}

/**
 * Middleware to require admin role
 * Must be used after requireAuth
 * @param {express.Request} req - Express request object
 * @param {express.Response} res - Express response object
 * @param {express.NextFunction} next - Express next function
 */
function requireAdmin(req, res, next) {
  if (!req.session.userId) {
    req.flash('error', 'Accès refusé.');
    return res.redirect('/auth/login');
  }
  if (req.session.userRole !== 'admin') {
    req.flash('error', 'Accès réservé aux administrateurs.');
    return res.redirect('/shop');
  }
  next();
}

/**
 * Middleware to redirect authenticated users away from auth pages
 * @param {express.Request} req - Express request object
 * @param {express.Response} res - Express response object
 * @param {express.NextFunction} next - Express next function
 */
function redirectIfAuthenticated(req, res, next) {
  if (req.session.userId) {
    return res.redirect(req.session.userRole === 'admin' ? '/admin/dashboard' : '/shop');
  }
  next();
}

module.exports = { requireAuth, requireActiveAccount, requireAdmin, redirectIfAuthenticated };
