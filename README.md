# Knowledge Learning

Plateforme e-learning avec système de réservation / achat en ligne.

**Projet Bilan - Développement Web - Centre Européen de Formation**

## Stack technique

- **Backend** : Node.js + Express.js (architecture MVC)
- **Base de données** : SQLite via Sequelize ORM
- **Template engine** : EJS
- **Authentification** : Sessions Express + bcrypt
- **Paiement** : Stripe (mode sandbox)
- **Tests** : Jest
- **Email** : Nodemailer (Mailtrap pour les tests)

## Prérequis

- Node.js >= 18.x
- npm >= 9.x

## Installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/votre-username/knowledge-learning.git
cd knowledge-learning

# 2. Installer les dépendances
npm install

# 3. Configurer les variables d'environnement
cp .env.example .env
# Editez .env avec vos clés Stripe et Mailtrap

# 4. Alimenter la base de données (données de démonstration)
npm run seed

# 5. Lancer l'application
npm start
```

L'application sera disponible sur **http://localhost:3000**

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@knowledge-learning.fr | Admin1234 |
| Client | client@knowledge-learning.fr | Client1234 |

## Lancer les tests

```bash
npm test
```

Pour le rapport de couverture :

```bash
npm run test:coverage
```

## Fonctionnalités

- Création de compte avec activation par email
- Authentification sécurisée (bcrypt + sessions)
- Boutique en ligne (cursus et leçons à l'unité)
- Paiement Stripe sandbox
- Espace apprenant personnel
- Validation des leçons
- Validation automatique du cursus (toutes leçons validées)
- Certification par thème (tous les cursus du thème validés)
- Backoffice administrateur
- Protection CSRF
- Validation du format des mots de passe

## Architecture MVC

```
knowledge-learning/
├── app.js                  # Point d'entrée Express
├── config/
│   ├── database.js         # Configuration Sequelize
│   └── email.js            # Configuration Nodemailer
├── models/                 # Couche données (Sequelize)
│   ├── index.js            # Associations entre modèles
│   ├── User.js
│   ├── Role.js
│   ├── Theme.js
│   ├── Cursus.js
│   ├── Lesson.js
│   ├── Order.js
│   ├── OrderItem.js
│   ├── UserLesson.js
│   ├── UserCursus.js
│   └── Certification.js
├── controllers/            # Logique métier
│   ├── authController.js
│   ├── shopController.js
│   ├── courseController.js
│   ├── paymentController.js
│   ├── certificationController.js
│   └── adminController.js
├── routes/                 # Définition des routes
├── middleware/             # Middlewares (auth, CSRF, locals)
├── views/                  # Templates EJS
│   ├── layouts/
│   ├── auth/
│   ├── shop/
│   ├── courses/
│   ├── certification/
│   └── admin/
├── public/                 # Assets statiques (CSS, JS)
├── seeders/                # Données initiales
└── tests/                  # Tests unitaires Jest
```

## Variables d'environnement

| Variable | Description |
|----------|-------------|
| NODE_ENV | Environnement (development/production/test) |
| PORT | Port du serveur (défaut : 3000) |
| SESSION_SECRET | Clé secrète pour les sessions |
| DB_PATH | Chemin vers le fichier SQLite |
| EMAIL_HOST | Hôte SMTP |
| EMAIL_PORT | Port SMTP |
| EMAIL_USER | Utilisateur SMTP |
| EMAIL_PASS | Mot de passe SMTP |
| STRIPE_SECRET_KEY | Clé secrète Stripe (sk_test_...) |
| STRIPE_PUBLIC_KEY | Clé publique Stripe (pk_test_...) |
| APP_URL | URL de l'application (pour les liens email) |

## Sécurité

- Mots de passe hashés avec **bcrypt** (12 rounds)
- Protection **CSRF** sur tous les formulaires POST
- Validation du format mot de passe (min. 8 chars, 1 majuscule, 1 chiffre)
- Sessions HTTP-only
- Gestion des rôles (admin/client)
- Accès au contenu vérifié avant affichage
# knowledge-learning
