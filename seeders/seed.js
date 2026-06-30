/**
 * @fileoverview Database seeder - populates the database with initial data
 * @module seeders/seed
 * @description Creates roles, admin user, client user, themes, cursus, and lessons
 * Run with: node seeders/seed.js
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { sequelize, Role, User, Theme, Cursus, Lesson, syncDatabase } = require('../models');

/**
 * Main seeder function - inserts all initial data
 * @returns {Promise<void>}
 */
async function seed() {
  try {
    console.log('🌱 Starting database seed...');

    // Sync tables
    await syncDatabase({ force: true });
    console.log('✅ Tables created');

    // ─── Roles ────────────────────────────────────────────────────
    const adminRole = await Role.create({ name: 'admin', created_by: 'system' });
    const clientRole = await Role.create({ name: 'client', created_by: 'system' });
    console.log('✅ Roles created');

    // ─── Users ────────────────────────────────────────────────────
    const adminUser = await User.create({
      first_name: 'Admin',
      last_name: 'Knowledge',
      email: 'admin@knowledge-learning.fr',
      password: 'Admin1234',
      is_active: true,
      role_id: adminRole.id,
      created_by: 'system',
      updated_by: 'system'
    });

    const clientUser = await User.create({
      first_name: 'Jean',
      last_name: 'Dupont',
      email: 'client@knowledge-learning.fr',
      password: 'Client1234',
      is_active: true,
      role_id: clientRole.id,
      created_by: 'system',
      updated_by: 'system'
    });
    console.log('✅ Users created (admin + client demo)');

    // ─── Themes & Content ─────────────────────────────────────────
    const themesData = [
      {
        name: 'Musique',
        description: 'Apprenez à jouer d\'un instrument de musique',
        cursus: [
          {
            title: 'Cursus d\'initiation à la guitare',
            price: 50,
            lessons: [
              { title: 'Découverte de l\'instrument', price: 26, lesson_order: 1 },
              { title: 'Les accords et les gammes', price: 26, lesson_order: 2 }
            ]
          },
          {
            title: 'Cursus d\'initiation au piano',
            price: 50,
            lessons: [
              { title: 'Découverte de l\'instrument', price: 26, lesson_order: 1 },
              { title: 'Les accords et les gammes', price: 26, lesson_order: 2 }
            ]
          }
        ]
      },
      {
        name: 'Informatique',
        description: 'Développez vos compétences numériques',
        cursus: [
          {
            title: 'Cursus d\'initiation au développement web',
            price: 60,
            lessons: [
              { title: 'Les langages Html et CSS', price: 32, lesson_order: 1 },
              { title: 'Dynamiser votre site avec Javascript', price: 32, lesson_order: 2 }
            ]
          }
        ]
      },
      {
        name: 'Jardinage',
        description: 'Découvrez les secrets d\'un beau jardin',
        cursus: [
          {
            title: 'Cursus d\'initiation au jardinage',
            price: 30,
            lessons: [
              { title: 'Les outils du jardinier', price: 16, lesson_order: 1 },
              { title: 'Jardiner avec la lune', price: 16, lesson_order: 2 }
            ]
          }
        ]
      },
      {
        name: 'Cuisine',
        description: 'Maîtrisez l\'art culinaire',
        cursus: [
          {
            title: 'Cursus d\'initiation à la cuisine',
            price: 44,
            lessons: [
              { title: 'Les modes de cuisson', price: 23, lesson_order: 1 },
              { title: 'Les saveurs', price: 23, lesson_order: 2 }
            ]
          },
          {
            title: 'Cursus d\'initiation à l\'art du dressage culinaire',
            price: 48,
            lessons: [
              { title: 'Mettre en œuvre le style dans l\'assiette', price: 26, lesson_order: 1 },
              { title: 'Harmoniser un repas à quatre plats', price: 26, lesson_order: 2 }
            ]
          }
        ]
      }
    ];

    for (const themeData of themesData) {
      const theme = await Theme.create({
        name: themeData.name,
        description: themeData.description,
        created_by: String(adminUser.id),
        updated_by: String(adminUser.id)
      });

      for (const cursusData of themeData.cursus) {
        const cursus = await Cursus.create({
          theme_id: theme.id,
          title: cursusData.title,
          price: cursusData.price,
          created_by: String(adminUser.id),
          updated_by: String(adminUser.id)
        });

        for (const lessonData of cursusData.lessons) {
          await Lesson.create({
            cursus_id: cursus.id,
            title: lessonData.title,
            price: lessonData.price,
            lesson_order: lessonData.lesson_order,
            content: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation
ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit
in voluptate velit esse cillum dolore eu fugat nulla pariatur. Excepteur sint occaecat cupidatat
non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

Leçon : ${lessonData.title} — Cursus : ${cursusData.title}`,
            created_by: String(adminUser.id),
            updated_by: String(adminUser.id)
          });
        }
      }
    }

    console.log('✅ Themes, cursus and lessons created');
    console.log('');
    console.log('🎉 Seed completed successfully!');
    console.log('');
    console.log('Demo accounts:');
    console.log('  Admin : admin@knowledge-learning.fr / Admin1234');
    console.log('  Client: client@knowledge-learning.fr / Client1234');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seed();
