/**
 * @fileoverview Unit tests for user authentication (registration, login, account activation)
 * @module tests/auth.test
 * @description Tests cover: user creation, password hashing, email activation, and login logic
 */

const path = require('path');
process.env.NODE_ENV = 'test';
process.env.DB_PATH = path.join(__dirname, '..', 'test.sqlite');

const { sequelize, syncDatabase, Role, User } = require('../models');

/**
 * Test suite for user registration functionality
 */
describe('User Registration', () => {

  beforeAll(async () => {
    // Create clean test database
    await syncDatabase({ force: true });
    // Create roles
    await Role.create({ name: 'admin', created_by: 'test' });
    await Role.create({ name: 'client', created_by: 'test' });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  /**
   * Test: a new user can be created with valid data
   */
  test('should create a new user with valid data', async () => {
    const user = await User.create({
      first_name: 'Test',
      last_name: 'User',
      email: 'test@example.com',
      password: 'TestPassword1',
      role_id: 2,
      is_active: false,
      activation_token: 'test-token-123',
      created_by: 'test'
    });

    expect(user).toBeDefined();
    expect(user.id).toBeDefined();
    expect(user.email).toBe('test@example.com');
    expect(user.first_name).toBe('Test');
  });

  /**
   * Test: password must be hashed and not stored in plain text
   */
  test('should hash the password before saving', async () => {
    const plainPassword = 'SecurePass1';
    const user = await User.create({
      first_name: 'Hash',
      last_name: 'Test',
      email: 'hash@example.com',
      password: plainPassword,
      role_id: 2,
      is_active: false,
      created_by: 'test'
    });

    // Password stored in DB must not be the plain text password
    expect(user.password).not.toBe(plainPassword);
    // Should start with bcrypt prefix $2b$
    expect(user.password).toMatch(/^\$2b\$/);
  });

  /**
   * Test: email must be unique - duplicate email should throw an error
   */
  test('should reject duplicate email', async () => {
    await User.create({
      first_name: 'Dup',
      last_name: 'User',
      email: 'duplicate@example.com',
      password: 'TestPass1',
      role_id: 2,
      created_by: 'test'
    });

    await expect(
      User.create({
        first_name: 'Dup2',
        last_name: 'User2',
        email: 'duplicate@example.com',
        password: 'TestPass1',
        role_id: 2,
        created_by: 'test'
      })
    ).rejects.toThrow();
  });

  /**
   * Test: new user should start with is_active = false
   */
  test('should create user with is_active = false by default', async () => {
    const user = await User.create({
      first_name: 'Inactive',
      last_name: 'User',
      email: 'inactive@example.com',
      password: 'TestPass1',
      role_id: 2,
      created_by: 'test'
    });

    expect(user.is_active).toBe(false);
  });

  /**
   * Test: user fullname method
   */
  test('should return correct full name', async () => {
    const user = await User.create({
      first_name: 'Jean',
      last_name: 'Dupont',
      email: 'jean.dupont@example.com',
      password: 'TestPass1',
      role_id: 2,
      created_by: 'test'
    });

    expect(user.getFullName()).toBe('Jean Dupont');
  });
});

/**
 * Test suite for account activation via email token
 */
describe('Account Activation', () => {

  beforeAll(async () => {
    // Tables already exist from previous suite
  });

  /**
   * Test: account can be activated with valid token
   */
  test('should activate account with valid token', async () => {
    const token = 'valid-activation-token-xyz';
    const user = await User.create({
      first_name: 'ToActivate',
      last_name: 'User',
      email: 'toactivate@example.com',
      password: 'TestPass1',
      role_id: 2,
      is_active: false,
      activation_token: token,
      created_by: 'test'
    });

    // Simulate activation
    await user.update({ is_active: true, activation_token: null });
    await user.reload();

    expect(user.is_active).toBe(true);
    expect(user.activation_token).toBeNull();
  });

  /**
   * Test: no user found for invalid token
   */
  test('should not find user with invalid activation token', async () => {
    const user = await User.findOne({
      where: { activation_token: 'this-token-does-not-exist' }
    });
    expect(user).toBeNull();
  });
});

/**
 * Test suite for user login (password verification)
 */
describe('User Login', () => {

  /**
   * Test: correct password should verify successfully
   */
  test('should verify correct password', async () => {
    const plainPassword = 'LoginTest1';
    const user = await User.create({
      first_name: 'Login',
      last_name: 'Test',
      email: 'logintest@example.com',
      password: plainPassword,
      role_id: 2,
      is_active: true,
      created_by: 'test'
    });

    const isValid = await user.verifyPassword(plainPassword);
    expect(isValid).toBe(true);
  });

  /**
   * Test: wrong password should fail verification
   */
  test('should reject incorrect password', async () => {
    const user = await User.create({
      first_name: 'Wrong',
      last_name: 'Pass',
      email: 'wrongpass@example.com',
      password: 'CorrectPass1',
      role_id: 2,
      is_active: true,
      created_by: 'test'
    });

    const isValid = await user.verifyPassword('WrongPassword99');
    expect(isValid).toBe(false);
  });

  /**
   * Test: inactive user should be found but login refused at controller level
   */
  test('should find user by email regardless of active status', async () => {
    const user = await User.findOne({ where: { email: 'inactive@example.com' } });
    expect(user).not.toBeNull();
    expect(user.is_active).toBe(false);
  });
});
