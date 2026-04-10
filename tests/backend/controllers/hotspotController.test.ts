import { Request, Response, NextFunction } from 'express';
import { HotspotController } from '../../../backend/src/controllers/hotspotController';
import { StellarService } from '../../../backend/src/services/stellarService';
import { DatabaseService } from '../../../backend/src/services/databaseService';

// Mock the services
jest.mock('../../../backend/src/services/stellarService');
jest.mock('../../../backend/src/services/databaseService');

describe('HotspotController', () => {
  let hotspotController: HotspotController;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    hotspotController = new HotspotController();
    
    mockRequest = {
      user: { id: 'test-user-id' },
      body: {},
      params: {}
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('registerHotspot', () => {
    it('should register a new hotspot successfully', async () => {
      const hotspotData = {
        location: 'San Francisco, CA',
        rewardRate: 0.001
      };

      mockRequest.body = hotspotData;

      const mockStellarService = StellarService as jest.MockedClass<typeof StellarService>;
      const mockDbService = DatabaseService as jest.MockedClass<typeof DatabaseService>;

      mockStellarService.prototype.registerHotspot = jest.fn().mockResolvedValue('HS_123');
      mockDbService.prototype.createHotspot = jest.fn().mockResolvedValue({
        id: 'HS_123',
        userId: 'test-user-id',
        location: 'San Francisco, CA',
        status: 'active',
        rewardRate: 0.001,
        createdAt: new Date()
      });

      await hotspotController.registerHotspot(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        hotspot: {
          id: 'HS_123',
          location: 'San Francisco, CA',
          status: 'active',
          rewardRate: 0.001,
          createdAt: expect.any(Date)
        }
      });
    });

    it('should return 401 if user is not authenticated', async () => {
      mockRequest.user = undefined;

      await hotspotController.registerHotspot(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Unauthorized'
      });
    });

    it('should handle validation errors', async () => {
      mockRequest.body = { location: '', rewardRate: -1 };

      await hotspotController.registerHotspot(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Validation error',
        details: expect.any(String)
      });
    });
  });

  describe('getUserHotspots', () => {
    it('should return user hotspots successfully', async () => {
      const mockHotspots = [
        {
          id: 'HS_123',
          location: 'San Francisco, CA',
          status: 'active',
          rewardRate: 0.001,
          createdAt: new Date(),
          lastHeartbeat: new Date(),
          connectedDevices: 5
        }
      ];

      const mockDbService = DatabaseService as jest.MockedClass<typeof DatabaseService>;
      mockDbService.prototype.getUserHotspots = jest.fn().mockResolvedValue(mockHotspots);

      await hotspotController.getUserHotspots(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        hotspots: [
          {
            id: 'HS_123',
            location: 'San Francisco, CA',
            status: 'active',
            rewardRate: 0.001,
            createdAt: expect.any(Date),
            lastHeartbeat: expect.any(Date),
            connectedDevices: 5
          }
        ]
      });
    });

    it('should return 401 if user is not authenticated', async () => {
      mockRequest.user = undefined;

      await hotspotController.getUserHotspots(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Unauthorized'
      });
    });
  });

  describe('updateHotspotStatus', () => {
    it('should update hotspot status successfully', async () => {
      mockRequest.params = { hotspotId: 'HS_123' };
      mockRequest.body = { status: 'maintenance' };

      const mockDbService = DatabaseService as jest.MockedClass<typeof DatabaseService>;
      const mockStellarService = StellarService as jest.MockedClass<typeof StellarService>;

      mockDbService.prototype.getHotspot = jest.fn().mockResolvedValue({
        id: 'HS_123',
        userId: 'test-user-id',
        status: 'active'
      });

      mockStellarService.prototype.updateHotspotStatus = jest.fn().mockResolvedValue(undefined);
      mockDbService.prototype.updateHotspotStatus = jest.fn().mockResolvedValue({
        id: 'HS_123',
        status: 'maintenance',
        updatedAt: new Date()
      });

      await hotspotController.updateHotspotStatus(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        hotspot: {
          id: 'HS_123',
          status: 'maintenance',
          updatedAt: expect.any(Date)
        }
      });
    });

    it('should return 403 if user does not own the hotspot', async () => {
      mockRequest.params = { hotspotId: 'HS_123' };
      mockRequest.body = { status: 'maintenance' };

      const mockDbService = DatabaseService as jest.MockedClass<typeof DatabaseService>;
      mockDbService.prototype.getHotspot = jest.fn().mockResolvedValue({
        id: 'HS_123',
        userId: 'different-user-id',
        status: 'active'
      });

      await hotspotController.updateHotspotStatus(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Forbidden'
      });
    });
  });

  describe('sendHeartbeat', () => {
    it('should send heartbeat successfully', async () => {
      mockRequest.params = { hotspotId: 'HS_123' };

      const mockDbService = DatabaseService as jest.MockedClass<typeof DatabaseService>;
      const mockStellarService = StellarService as jest.MockedClass<typeof StellarService>;

      mockDbService.prototype.getHotspot = jest.fn().mockResolvedValue({
        id: 'HS_123',
        userId: 'test-user-id',
        status: 'active'
      });

      mockStellarService.prototype.sendHeartbeat = jest.fn().mockResolvedValue(undefined);
      mockDbService.prototype.updateHeartbeat = jest.fn().mockResolvedValue({
        id: 'HS_123',
        lastHeartbeat: new Date()
      });

      await hotspotController.sendHeartbeat(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        heartbeat: {
          hotspotId: 'HS_123',
          lastHeartbeat: expect.any(Date)
        }
      });
    });
  });

  describe('getActiveHotspots', () => {
    it('should return active hotspots', async () => {
      const mockActiveHotspots = [
        {
          id: 'HS_123',
          location: 'San Francisco, CA',
          status: 'active',
          connectedDevices: 5
        }
      ];

      const mockDbService = DatabaseService as jest.MockedClass<typeof DatabaseService>;
      mockDbService.prototype.getActiveHotspots = jest.fn().mockResolvedValue(mockActiveHotspots);

      await hotspotController.getActiveHotspots(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        hotspots: [
          {
            id: 'HS_123',
            location: 'San Francisco, CA',
            status: 'active',
            connectedDevices: 5
          }
        ]
      });
    });
  });
});
