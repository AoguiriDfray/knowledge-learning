/**
 * @fileoverview Locals middleware - injects shared variables into all views
 * @module middleware/locals
 */

/**
 * Middleware to set common view locals for all requests
 * Makes flash messages and auth state available in every template
 * @param {express.Request} req - Express request object
 * @param {express.Response} res - Express response object
 * @param {express.NextFunction} next - Express next function
 */
function setLocals(req, res, next) {
  // Flash messages
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.info = req.flash('info');

  // Current authenticated user info
  res.locals.currentUser = req.session.userId
    ? {
        id: req.session.userId,
        name: req.session.userName,
        role: req.session.userRole
      }
    : null;

  res.locals.isAuthenticated = !!req.session.userId;
  res.locals.isAdmin = req.session.userRole === 'admin';

  // CSRF token helper (if csurf is enabled)
  if (req.csrfToken) {
    res.locals.csrfToken = req.csrfToken();
  } else {
    res.locals.csrfToken = '';
  }

  next();
}

module.exports = setLocals;
