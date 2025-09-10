/**
 * Jest setup file for E2E mocked tests
 * Sets environment variables and global configurations
 */

// Set environment to test for mock implementations
process.env.NODE_ENV = 'test';

// Set global flag for Jest setup
global.__JEST_SETUP__ = true;

// Mock Prisma client for E2E tests
process.env.DATABASE_URL = 'file:./test.db';

// Mock environment variables that might be needed
process.env.JWT_SECRET = 'mocked-jwt-secret-for-testing';
process.env.PORT = '3000';
