import dotenv from 'dotenv';

// Load test environment variables
dotenv.config({ path: '../backend/.env.test' });

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5433/omnimesh_test';
process.env.REDIS_URL = 'redis://localhost:6380';

// Global test setup
beforeAll(async () => {
  // Add any global setup here
  console.log('Setting up test environment...');
});

afterAll(async () => {
  // Add any global cleanup here
  console.log('Cleaning up test environment...');
});

// Mock console methods in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
