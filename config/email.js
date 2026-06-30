/**
 * @fileoverview Email service configuration using Nodemailer
 * @module config/email
 */

const nodemailer = require('nodemailer');
require('dotenv').config();

/**
 * Nodemailer transporter configured with environment variables
 * Supports both sandbox (Mailtrap) and production SMTP servers
 * @type {nodemailer.Transporter}
 */
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
  port: parseInt(process.env.EMAIL_PORT) || 2525,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

/**
 * Send account activation email to a new user
 * @param {string} email - Recipient email address
 * @param {string} token - Unique activation token
 * @param {string} firstName - User's first name for personalization
 * @returns {Promise<object>} Nodemailer send result
 */
async function sendActivationEmail(email, token, firstName) {
  const activationUrl = `${process.env.APP_URL}/auth/activate/${token}`;

  const mailOptions = {
    from: `"Knowledge Learning" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: 'Activez votre compte Knowledge Learning',
    html: `
      <div style="font-family: 'Comic Sans MS', cursive; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f1f8fc;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #0074c7;">Knowledge Learning</h1>
        </div>
        <h2 style="color: #384050;">Bonjour ${firstName},</h2>
        <p style="color: #384050;">Merci de vous être inscrit sur Knowledge Learning !</p>
        <p style="color: #384050;">Pour activer votre compte, cliquez sur le bouton ci-dessous :</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${activationUrl}"
             style="background-color: #0074c7; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-size: 16px;">
            Activer mon compte
          </a>
        </div>
        <p style="color: #384050;">Ou copiez ce lien dans votre navigateur :</p>
        <p style="color: #0074c7; word-break: break-all;">${activationUrl}</p>
        <hr style="border-color: #0074c7;">
        <p style="color: #384050; font-size: 12px;">Si vous n'avez pas créé de compte, ignorez cet email.</p>
      </div>
    `
  };

  return transporter.sendMail(mailOptions);
}

module.exports = { transporter, sendActivationEmail };
