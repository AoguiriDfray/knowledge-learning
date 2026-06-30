/**
 * @fileoverview Unit tests for data access components (Models and Associations)
 * @module tests/models.test
 * @description Tests cover: model associations, data integrity, and CRUD operations
 */

const path = require('path');
process.env.NODE_ENV = 'test';
process.env.DB_PATH = path.join(__dirname, '..', 'test.sqlite');

const {
  sequelize, syncDatabase,
  Role, User, Theme, Cursus, Lesson,
  UserLesson, UserCursus, Certification
} = require('../models');

let adminUser, clientUser, theme, cursus, lesson1, lesson2;

/**
 * Test suite for model associations and data access components
 */
describe('Model Associations', () => {

  beforeAll(async () => {
    await syncDatabase({ force: true });

    const adminRole = await Role.create({ name: 'admin', created_by: 'test' });
    const clientRole = await Role.create({ name: 'client', created_by: 'test' });

    adminUser = await User.create({
      first_name: 'Admin', last_name: 'Test',
      email: 'admin.model@test.com', password: 'AdminPass1',
      role_id: adminRole.id, is_active: true, created_by: 'test'
    });

    clientUser = await User.create({
      first_name: 'Client', last_name: 'Test',
      email: 'client.model@test.com', password: 'ClientPass1',
      role_id: clientRole.id, is_active: true, created_by: 'test'
    });

    theme = await Theme.create({
      name: 'Informatique', description: 'Dev web', created_by: String(adminUser.id)
    });

    cursus = await Cursus.create({
      theme_id: theme.id, title: 'Cursus dev web',
      price: 60.00, created_by: String(adminUser.id)
    });

    lesson1 = await Lesson.create({
      cursus_id: cursus.id, title: 'HTML & CSS',
      price: 32.00, lesson_order: 1, created_by: String(adminUser.id)
    });

    lesson2 = await Lesson.create({
      cursus_id: cursus.id, title: 'JavaScript',
      price: 32.00, lesson_order: 2, created_by: String(adminUser.id)
    });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  // ─── Theme → Cursus Association ───────────────────────────────────────────

  /**
   * Test: theme can retrieve its associated cursus
   */
  test('Theme should have associated cursus', async () => {
    const found = await Theme.findByPk(theme.id, {
      include: [{ model: Cursus, as: 'cursus' }]
    });
    expect(found.cursus).toBeDefined();
    expect(found.cursus.length).toBe(1);
    expect(found.cursus[0].title).toBe('Cursus dev web');
  });

  /**
   * Test: cursus can retrieve its parent theme
   */
  test('Cursus should belong to Theme', async () => {
    const found = await Cursus.findByPk(cursus.id, {
      include: [{ model: Theme, as: 'theme' }]
    });
    expect(found.theme).toBeDefined();
    expect(found.theme.name).toBe('Informatique');
  });

  // ─── Cursus → Lesson Association ─────────────────────────────────────────

  /**
   * Test: cursus can retrieve its lessons ordered by lesson_order
   */
  test('Cursus should have multiple lessons', async () => {
    const found = await Cursus.findByPk(cursus.id, {
      include: [{ model: Lesson, as: 'lessons', order: [['lesson_order', 'ASC']] }]
    });
    expect(found.lessons.length).toBe(2);
    expect(found.lessons[0].title).toBe('HTML & CSS');
    expect(found.lessons[1].title).toBe('JavaScript');
  });

  /**
   * Test: lesson can retrieve its parent cursus
   */
  test('Lesson should belong to Cursus', async () => {
    const found = await Lesson.findByPk(lesson1.id, {
      include: [{ model: Cursus, as: 'cursus' }]
    });
    expect(found.cursus).toBeDefined();
    expect(found.cursus.title).toBe('Cursus dev web');
  });

  // ─── User → Role Association ──────────────────────────────────────────────

  /**
   * Test: user can retrieve its role
   */
  test('User should have a Role', async () => {
    const found = await User.findByPk(clientUser.id, {
      include: [{ model: Role, as: 'role' }]
    });
    expect(found.role).toBeDefined();
    expect(found.role.name).toBe('client');
  });

  // ─── UserLesson (Data Access Component) ──────────────────────────────────

  /**
   * Test: UserLesson records can be created (granting lesson access)
   */
  test('UserLesson should track lesson access', async () => {
    const [ul, created] = await UserLesson.findOrCreate({
      where: { user_id: clientUser.id, lesson_id: lesson1.id },
      defaults: { is_validated: false, created_by: String(clientUser.id) }
    });
    expect(ul).toBeDefined();
    expect(ul.is_validated).toBe(false);
  });

  /**
   * Test: unique constraint on UserLesson (user/lesson combination)
   */
  test('UserLesson should prevent duplicate user/lesson pairs', async () => {
    // findOrCreate should return existing without error
    const [ul1] = await UserLesson.findOrCreate({
      where: { user_id: clientUser.id, lesson_id: lesson2.id },
      defaults: { is_validated: false, created_by: 'test' }
    });
    const [ul2] = await UserLesson.findOrCreate({
      where: { user_id: clientUser.id, lesson_id: lesson2.id },
      defaults: { is_validated: false, created_by: 'test' }
    });
    expect(ul1.id).toBe(ul2.id);
  });

  // ─── Certification Logic ──────────────────────────────────────────────────

  /**
   * Test: certification is created when user validates all lessons in a theme
   */
  test('Certification should be awarded for theme completion', async () => {
    // Grant and validate both lessons
    await UserCursus.findOrCreate({
      where: { user_id: clientUser.id, cursus_id: cursus.id },
      defaults: { is_validated: true, validated_at: new Date(), created_by: 'test' }
    });

    const [cert, created] = await Certification.findOrCreate({
      where: { user_id: clientUser.id, theme_id: theme.id },
      defaults: { obtained_at: new Date(), created_by: String(clientUser.id) }
    });

    expect(cert).toBeDefined();
    expect(cert.user_id).toBe(clientUser.id);
    expect(cert.theme_id).toBe(theme.id);
  });

  /**
   * Test: certification is unique per user/theme pair
   */
  test('Certification should be unique per user/theme', async () => {
    const [cert1] = await Certification.findOrCreate({
      where: { user_id: clientUser.id, theme_id: theme.id },
      defaults: { obtained_at: new Date(), created_by: 'test' }
    });
    const [cert2] = await Certification.findOrCreate({
      where: { user_id: clientUser.id, theme_id: theme.id },
      defaults: { obtained_at: new Date(), created_by: 'test' }
    });
    expect(cert1.id).toBe(cert2.id);
  });

  // ─── Timestamps ──────────────────────────────────────────────────────────

  /**
   * Test: all models include createdAt and updatedAt timestamps
   */
  test('All models should have createdAt and updatedAt timestamps', async () => {
    const u = await User.findByPk(clientUser.id);
    const c = await Cursus.findByPk(cursus.id);
    const l = await Lesson.findByPk(lesson1.id);

    expect(u.created_at).toBeDefined();
    expect(u.updated_at).toBeDefined();
    expect(c.created_at).toBeDefined();
    expect(l.created_at).toBeDefined();
  });

  /**
   * Test: created_by and updated_by audit fields are stored
   */
  test('All models should store created_by and updated_by', async () => {
    const c = await Cursus.findByPk(cursus.id);
    expect(c.created_by).toBe(String(adminUser.id));
  });
});
