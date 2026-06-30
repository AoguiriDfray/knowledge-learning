/**
 * @fileoverview Authentication controller - handles user registration, login, activation
 * @module controllers/authController
 */

const { v4: uuidv4 } = require('uuid');
const { User, Role } = require('../models');
const { sendActivationEmail } = require('../config/email');

/**
 * AuthController class - manages authentication-related HTTP actions
 * @class AuthController
 */
class AuthController {

  /**
   * Display the registration form
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  showRegister(req, res) {
    res.render('auth/register', {
      title: 'Créer un compte',
      csrfToken: req.csrfToken ? req.csrfToken() : '',
      errors: [],
      old: {}
    });
  }

  /**
   * Handle user registration
   * Creates account with client role, sends activation email
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async register(req, res) {
    const { first_name, last_name, email, password, password_confirm } = req.body;

    // Validate password format: min 8 chars, at least 1 uppercase, 1 number
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
    const errors = [];

    if (!first_name || first_name.trim().length < 2) {
      errors.push({ msg: 'Le prénom doit contenir au moins 2 caractères.' });
    }
    if (!last_name || last_name.trim().length < 2) {
      errors.push({ msg: 'Le nom doit contenir au moins 2 caractères.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push({ msg: 'Adresse email invalide.' });
    }
    if (!passwordRegex.test(password)) {
      errors.push({
        msg: 'Le mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre.'
      });
    }
    if (password !== password_confirm) {
      errors.push({ msg: 'Les mots de passe ne correspondent pas.' });
    }

    if (errors.length > 0) {
      return res.render('auth/register', {
        title: 'Créer un compte',
        csrfToken: req.csrfToken ? req.csrfToken() : '',
        errors,
        old: { first_name, last_name, email }
      });
    }

    try {
      // Check if email already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.render('auth/register', {
          title: 'Créer un compte',
          csrfToken: req.csrfToken ? req.csrfToken() : '',
          errors: [{ msg: 'Cette adresse email est déjà utilisée.' }],
          old: { first_name, last_name, email }
        });
      }

      // Get client role (default role for new users)
      const clientRole = await Role.findOne({ where: { name: 'client' } });

      // Generate unique activation token
      const activationToken = uuidv4();

      // In development mode: auto-activate account so users can log in immediately
      const isDev = process.env.NODE_ENV !== 'production';

      // Create user (password hashed by model hook)
      const user = await User.create({
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        email: email.toLowerCase().trim(),
        password,
        activation_token: isDev ? null : activationToken,
        role_id: clientRole ? clientRole.id : 2,
        is_active: isDev ? true : false, // Auto-activate in development
        created_by: 'system'
      });

      // Try to send activation email (only in production or if email is configured)
      let emailSent = false;
      if (!isDev) {
        try {
          await sendActivationEmail(email, activationToken, first_name);
          emailSent = true;
        } catch (emailError) {
          console.warn('Email sending failed:', emailError.message);
        }
      }

      if (isDev) {
        // Development: account is immediately active, redirect straight to login
        req.flash('success', `🎉 Compte créé avec succès ! Vous pouvez vous connecter immédiatement, ${first_name}.`);
      } else if (emailSent) {
        req.flash('success', 'Compte créé ! Vérifiez votre email pour activer votre compte.');
      } else {
        // Email failed in production: show activation link directly
        const activationUrl = `${process.env.APP_URL || 'http://localhost:3000'}/auth/activate/${activationToken}`;
        req.flash('info', `Compte créé ! Le lien d'activation : ${activationUrl}`);
      }

      res.redirect('/auth/login');

    } catch (error) {
      console.error('Registration error:', error);
      res.render('auth/register', {
        title: 'Créer un compte',
        csrfToken: req.csrfToken ? req.csrfToken() : '',
        errors: [{ msg: 'Une erreur est survenue. Veuillez réessayer.' }],
        old: { first_name, last_name, email }
      });
    }
  }

  /**
   * Activate a user account using the token from the email link
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async activateAccount(req, res) {
    const { token } = req.params;

    try {
      const user = await User.findOne({ where: { activation_token: token } });

      if (!user) {
        req.flash('error', 'Lien d\'activation invalide ou expiré.');
        return res.redirect('/auth/login');
      }

      if (user.is_active) {
        req.flash('info', 'Votre compte est déjà activé.');
        return res.redirect('/auth/login');
      }

      // Activate the account
      await user.update({
        is_active: true,
        activation_token: null,
        updated_by: String(user.id)
      });

      req.flash('success', 'Compte activé avec succès ! Vous pouvez maintenant vous connecter.');
      res.redirect('/auth/login');

    } catch (error) {
      console.error('Activation error:', error);
      req.flash('error', 'Une erreur est survenue lors de l\'activation.');
      res.redirect('/auth/login');
    }
  }

  /**
   * Display the login form
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  showLogin(req, res) {
    res.render('auth/login', {
      title: 'Connexion',
      csrfToken: req.csrfToken ? req.csrfToken() : '',
      errors: []
    });
  }

  /**
   * Handle user login
   * Verifies credentials, checks account activation, creates session
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  async login(req, res) {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.render('auth/login', {
        title: 'Connexion',
        csrfToken: req.csrfToken ? req.csrfToken() : '',
        errors: [{ msg: 'Email et mot de passe requis.' }]
      });
    }

    try {
      const user = await User.findOne({
        where: { email: email.toLowerCase().trim() },
        include: [{ model: Role, as: 'role' }]
      });

      if (!user) {
        return res.render('auth/login', {
          title: 'Connexion',
          csrfToken: req.csrfToken ? req.csrfToken() : '',
          errors: [{ msg: 'Email ou mot de passe incorrect.' }]
        });
      }

      const isValid = await user.verifyPassword(password);
      if (!isValid) {
        return res.render('auth/login', {
          title: 'Connexion',
          csrfToken: req.csrfToken ? req.csrfToken() : '',
          errors: [{ msg: 'Email ou mot de passe incorrect.' }]
        });
      }

      if (!user.is_active) {
        return res.render('auth/login', {
          title: 'Connexion',
          csrfToken: req.csrfToken ? req.csrfToken() : '',
          errors: [{ msg: 'Votre compte n\'est pas encore activé. Vérifiez votre email.' }]
        });
      }

      // Create authenticated session
      req.session.userId = user.id;
      req.session.userRole = user.role ? user.role.name : 'client';
      req.session.userName = user.getFullName();

      req.flash('success', `Bienvenue, ${user.first_name} !`);

      // Redirect admin to backoffice, others to shop
      if (req.session.userRole === 'admin') {
        return res.redirect('/admin/dashboard');
      }
      res.redirect('/shop');

    } catch (error) {
      console.error('Login error:', error);
      res.render('auth/login', {
        title: 'Connexion',
        csrfToken: req.csrfToken ? req.csrfToken() : '',
        errors: [{ msg: 'Une erreur est survenue. Veuillez réessayer.' }]
      });
    }
  }

  /**
   * Log the user out and destroy the session
   * @param {express.Request} req - Express request object
   * @param {express.Response} res - Express response object
   */
  logout(req, res) {
    req.session.destroy((err) => {
      if (err) {
        console.error('Session destroy error:', err);
      }
      res.redirect('/auth/login');
    });
  }
}

module.exports = new AuthController();
