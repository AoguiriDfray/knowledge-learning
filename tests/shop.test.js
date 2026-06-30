/**
 * @fileoverview Unit tests for the purchase functionality (e-commerce)
 * @module tests/shop.test
 * @description Tests cover: order creation, access granting, and order item tracking
 */

const path = require('path');
process.env.NODE_ENV = 'test';
process.env.DB_PATH = path.join(__dirname, '..', 'test.sqlite');

const {
  sequelize, syncDatabase,
  Role, User, Theme, Cursus, Lesson, Order, OrderItem, UserLesson, UserCursus
} = require('../models');

let testUser, testCursus, testLesson, testTheme;

/**
 * Test suite for the purchase/e-commerce functionality
 */
describe('Purchase Functionality', () => {

  beforeAll(async () => {
    // Ensure clean DB
    await syncDatabase({ force: true });

    // Create role
    await Role.create({ name: 'admin', created_by: 'test' });
    const clientRole = await Role.create({ name: 'client', created_by: 'test' });

    // Create test user
    testUser = await User.create({
      first_name: 'Shop',
      last_name: 'User',
      email: 'shopuser@example.com',
      password: 'ShopTest1',
      role_id: clientRole.id,
      is_active: true,
      created_by: 'test'
    });

    // Create test content
    testTheme = await Theme.create({
      name: 'Test Theme',
      description: 'Test',
      created_by: String(testUser.id)
    });

    testCursus = await Cursus.create({
      theme_id: testTheme.id,
      title: 'Test Cursus',
      price: 50.00,
      created_by: String(testUser.id)
    });

    testLesson = await Lesson.create({
      cursus_id: testCursus.id,
      title: 'Test Lesson',
      price: 26.00,
      lesson_order: 1,
      created_by: String(testUser.id)
    });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  /**
   * Test: an order can be created for a cursus purchase
   */
  test('should create an order for cursus purchase', async () => {
    const order = await Order.create({
      user_id: testUser.id,
      total: testCursus.price,
      status: 'completed',
      stripe_payment_id: 'pi_test_sandbox_123',
      created_by: String(testUser.id),
      updated_by: String(testUser.id)
    });

    expect(order).toBeDefined();
    expect(order.id).toBeDefined();
    expect(order.status).toBe('completed');
    expect(parseFloat(order.total)).toBe(50);
  });

  /**
   * Test: order item is recorded with correct type and price
   */
  test('should create order item with correct item_type', async () => {
    const order = await Order.create({
      user_id: testUser.id,
      total: testLesson.price,
      status: 'completed',
      stripe_payment_id: 'pi_test_lesson_456',
      created_by: String(testUser.id)
    });

    const item = await OrderItem.create({
      order_id: order.id,
      item_type: 'lesson',
      item_id: testLesson.id,
      price: testLesson.price,
      created_by: String(testUser.id)
    });

    expect(item.item_type).toBe('lesson');
    expect(parseFloat(item.price)).toBe(26);
  });

  /**
   * Test: purchasing a cursus grants access (UserCursus record created)
   */
  test('should grant cursus access on purchase', async () => {
    const [userCursus, created] = await UserCursus.findOrCreate({
      where: { user_id: testUser.id, cursus_id: testCursus.id },
      defaults: {
        is_validated: false,
        created_by: String(testUser.id),
        updated_by: String(testUser.id)
      }
    });

    expect(userCursus).toBeDefined();
    expect(userCursus.user_id).toBe(testUser.id);
    expect(userCursus.cursus_id).toBe(testCursus.id);
    expect(userCursus.is_validated).toBe(false);
  });

  /**
   * Test: purchasing a lesson grants access (UserLesson record created)
   */
  test('should grant lesson access on purchase', async () => {
    const [userLesson, created] = await UserLesson.findOrCreate({
      where: { user_id: testUser.id, lesson_id: testLesson.id },
      defaults: {
        is_validated: false,
        created_by: String(testUser.id),
        updated_by: String(testUser.id)
      }
    });

    expect(userLesson).toBeDefined();
    expect(userLesson.lesson_id).toBe(testLesson.id);
    expect(userLesson.is_validated).toBe(false);
  });

  /**
   * Test: validating a lesson sets is_validated to true
   */
  test('should validate a lesson', async () => {
    const userLesson = await UserLesson.findOne({
      where: { user_id: testUser.id, lesson_id: testLesson.id }
    });

    await userLesson.update({
      is_validated: true,
      validated_at: new Date(),
      updated_by: String(testUser.id)
    });

    await userLesson.reload();
    expect(userLesson.is_validated).toBe(true);
    expect(userLesson.validated_at).not.toBeNull();
  });

  /**
   * Test: an order stores the Stripe payment ID
   */
  test('should store stripe payment id in order', async () => {
    const stripeId = 'pi_test_stripe_789';
    const order = await Order.create({
      user_id: testUser.id,
      total: 30,
      status: 'completed',
      stripe_payment_id: stripeId,
      created_by: String(testUser.id)
    });

    expect(order.stripe_payment_id).toBe(stripeId);
  });
});
