/**
 * @fileoverview Main application entry point for Knowledge Learning platform
 * @module app
 * @description Express application with MVC architecture, session management,
 * CSRF protection, and Sequelize ORM for the Knowledge Learning e-learning platform.
 */

require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');
const methodOverride = require('method-override');
const expressLayouts = require('express-ejs-layouts');

const app = express();

// ─── View Engine ─────────────────────────────────────────────────────────────
app.use(expressLayouts);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('layout', 'layouts/main');
app.set('layout extractScripts', true);
app.set('layout extractStyles', true);

// ─── Static Files ─────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ─── Method Override (for PUT/DELETE in forms) ───────────────────────────────
app.use(methodOverride('_method'));

// ─── Session ─────────────────────────────────────────────────────────────────
app.use(session({
  secret: process.env.SESSION_SECRET || 'knowledge_learning_default_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// ─── Flash Messages ───────────────────────────────────────────────────────────
app.use(flash());

// ─── CSRF Protection ─────────────────────────────────────────────────────────
// Using a manual CSRF implementation to avoid csurf deprecated package issues
app.use((req, res, next) => {
  // Generate CSRF token on GET, validate on POST/PUT/DELETE
  if (!req.session.csrfToken) {
    req.session.csrfToken = Math.random().toString(36).substr(2);
  }

  req.csrfToken = () => req.session.csrfToken;

  // Validate CSRF on state-changing methods
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    const token = req.body._csrf || req.headers['x-csrf-token'];
    // Allow API payment routes with JSON
    if (req.path.includes('/payment/') && req.headers['content-type']?.includes('application/json')) {
      return next();
    }
    if (token !== req.session.csrfToken) {
      // Regenerate token on mismatch
      req.session.csrfToken = Math.random().toString(36).substr(2);
      return res.status(403).render('error', {
        title: 'Erreur de sécurité',
        message: 'Token CSRF invalide. Veuillez rafraîchir la page et réessayer.',
        currentUser: null,
        isAuthenticated: false,
        isAdmin: false,
        csrfToken: req.csrfToken(),
        success: [],
        error: [],
        info: []
      });
    }
  }
  next();
});

// ─── View Locals Middleware ───────────────────────────────────────────────────
const setLocals = require('./middleware/locals');
app.use(setLocals);

// ─── Routes ──────────────────────────────────────────────────────────────────
const authRoutes = require('./routes/auth');
const shopRoutes = require('./routes/shop');
const paymentRoutes = require('./routes/payment');
const coursesRoutes = require('./routes/courses');
const certificationRoutes = require('./routes/certification');
const adminRoutes = require('./routes/admin');

app.get('/', (req, res) => {
  res.redirect('/shop');
});

app.use('/auth', authRoutes);
app.use('/shop', shopRoutes);
app.use('/payment', paymentRoutes);
app.use('/courses', coursesRoutes);
app.use('/certifications', certificationRoutes);
app.use('/admin', adminRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page introuvable',
    message: 'La page que vous cherchez n\'existe pas.',
    currentUser: res.locals.currentUser,
    isAuthenticated: res.locals.isAuthenticated,
    isAdmin: res.locals.isAdmin,
    csrfToken: res.locals.csrfToken,
    success: [],
    error: [],
    info: []
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).render('error', {
    title: 'Erreur serveur',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Une erreur est survenue.',
    currentUser: res.locals.currentUser,
    isAuthenticated: res.locals.isAuthenticated,
    isAdmin: res.locals.isAdmin,
    csrfToken: res.locals.csrfToken || '',
    success: [],
    error: [],
    info: []
  });
});

// ─── Database & Server Startup ────────────────────────────────────────────────
const { syncDatabase } = require('./models');
const PORT = process.env.PORT || 3000;

/**
 * Initialize the database and start the HTTP server
 * @returns {Promise<http.Server>} The running HTTP server
 */
async function startServer() {
  try {
    // Sync all models (creates tables if they don't exist)
    await syncDatabase({});
    console.log('✅ Database synchronized');

    const server = app.listen(PORT, () => {
      console.log(`🚀 Knowledge Learning running at http://localhost:${PORT}`);
      console.log(`📚 Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    return server;
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Only start server if this file is run directly (not imported in tests)
if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
