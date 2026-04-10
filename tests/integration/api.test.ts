import request from 'supertest';
import { app } from '../../backend/src/index';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('API Integration Tests', () => {
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    // Clean up test database
    await prisma.user.deleteMany();
    await prisma.hotspot.deleteMany();
    await prisma.device.deleteMany();
    
    // Create test user and get auth token
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'testpassword123',
        stellarAddress: 'GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7'
      });

    authToken = response.body.data.token;
    userId = response.body.data.user.id;
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe('Authentication', () => {
    it('should register a new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test2@example.com',
          password: 'testpassword123',
          stellarAddress: 'GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('test2@example.com');
      expect(response.body.data.token).toBeDefined();
    });

    it('should login existing user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'testpassword123'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeDefined();
    });

    it('should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Hotspots', () => {
    let hotspotId: string;

    it('should register a new hotspot', async () => {
      const response = await request(app)
        .post('/api/hotspots')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          location: 'San Francisco, CA',
          rewardRate: 0.001,
          latitude: 37.7749,
          longitude: -122.4194
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.hotspot.location).toBe('San Francisco, CA');
      
      hotspotId = response.body.data.hotspot.id;
    });

    it('should get user hotspots', async () => {
      const response = await request(app)
        .get('/api/hotspots')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.hotspots).toHaveLength(1);
      expect(response.body.data.hotspots[0].location).toBe('San Francisco, CA');
    });

    it('should update hotspot status', async () => {
      const response = await request(app)
        .put(`/api/hotspots/${hotspotId}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          status: 'maintenance'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.hotspot.status).toBe('maintenance');
    });

    it('should send heartbeat', async () => {
      const response = await request(app)
        .post(`/api/hotspots/${hotspotId}/heartbeat`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.heartbeat.hotspotId).toBe(hotspotId);
    });

    it('should get active hotspots (public)', async () => {
      const response = await request(app)
        .get('/api/hotspots/active');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.hotspots)).toBe(true);
    });
  });

  describe('Devices', () => {
    let deviceId: string;
    let hotspotId: string;

    beforeAll(async () => {
      // Get a hotspot for device testing
      const hotspots = await request(app)
        .get('/api/hotspots')
        .set('Authorization', `Bearer ${authToken}`);
      
      if (hotspots.body.data.hotspots.length > 0) {
        hotspotId = hotspots.body.data.hotspots[0].id;
      }
    });

    it('should register a new device', async () => {
      const response = await request(app)
        .post('/api/devices')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          deviceType: 'Pet Tracker',
          hotspotId: hotspotId
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.device.deviceType).toBe('Pet Tracker');
      
      deviceId = response.body.data.device.id;
    });

    it('should get user devices', async () => {
      const response = await request(app)
        .get('/api/devices')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.devices).toHaveLength(1);
      expect(response.body.data.devices[0].deviceType).toBe('Pet Tracker');
    });

    it('should update device status', async () => {
      const response = await request(app)
        .put(`/api/devices/${deviceId}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          status: 'inactive',
          batteryLevel: 75
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.device.status).toBe('inactive');
      expect(response.body.data.device.batteryLevel).toBe(75);
    });

    it('should record data transfer', async () => {
      const response = await request(app)
        .post('/api/devices/transfer')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          deviceId: deviceId,
          dataAmount: 0.5
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.transfer.dataAmount).toBe(0.5);
    });

    it('should get device usage', async () => {
      const response = await request(app)
        .get(`/api/devices/${deviceId}/usage`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.device.id).toBe(deviceId);
      expect(response.body.data.usage).toBeDefined();
    });
  });

  describe('Rewards', () => {
    let hotspotId: string;

    beforeAll(async () => {
      // Get a hotspot for reward testing
      const hotspots = await request(app)
        .get('/api/hotspots')
        .set('Authorization', `Bearer ${authToken}`);
      
      if (hotspots.body.data.hotspots.length > 0) {
        hotspotId = hotspots.body.data.hotspots[0].id;
      }
    });

    it('should create reward claim', async () => {
      const response = await request(app)
        .post('/api/rewards/claim')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          hotspotId: hotspotId,
          dataUnits: 1000,
          poolId: 'pool_01'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.claim.amount).toBeGreaterThan(0);
    });

    it('should get user rewards', async () => {
      const response = await request(app)
        .get('/api/rewards')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.rewards)).toBe(true);
      expect(response.body.data.summary).toBeDefined();
    });

    it('should get reward pools', async () => {
      const response = await request(app)
        .get('/api/rewards/pools')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.pools)).toBe(true);
    });

    it('should get reward statistics', async () => {
      const response = await request(app)
        .get('/api/rewards/stats')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.userStats).toBeDefined();
      expect(response.body.data.networkStats).toBeDefined();
    });
  });

  describe('Network', () => {
    it('should get network statistics', async () => {
      const response = await request(app)
        .get('/api/network/stats');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.totalHotspots).toBeDefined();
      expect(response.body.data.activeHotspots).toBeDefined();
      expect(response.body.data.totalDevices).toBeDefined();
    });

    it('should get regional statistics', async () => {
      const response = await request(app)
        .get('/api/network/regions');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.regions)).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should return 401 for unauthorized requests', async () => {
      const response = await request(app)
        .get('/api/hotspots');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/api/non-existent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid input', async () => {
      const response = await request(app)
        .post('/api/hotspots')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          location: '',  // Invalid: empty location
          rewardRate: -1  // Invalid: negative rate
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation error');
    });
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
      expect(response.body.service).toBe('OmniMesh Backend API');
    });
  });
});
