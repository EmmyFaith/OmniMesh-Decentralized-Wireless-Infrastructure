import { Request, Response, NextFunction } from 'express';
import { StellarService } from '../services/stellarService';
import { DatabaseService } from '../services/databaseService';
import { logger } from '../utils/logger';
import { CreateDeviceSchema, UpdateDeviceSchema } from '../types/validation';

export class DeviceController {
  private stellarService: StellarService;
  private dbService: DatabaseService;

  constructor() {
    this.stellarService = new StellarService();
    this.dbService = new DatabaseService();
  }

  // Register a new device
  registerDevice = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { error } = CreateDeviceSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Validation error',
          details: error.details[0].message
        });
      }

      const { deviceType, hotspotId } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Register device on Stellar
      const deviceId = await this.stellarService.registerDevice(
        userId,
        deviceType,
        hotspotId
      );

      // Save to database
      const device = await this.dbService.createDevice({
        id: deviceId,
        userId,
        deviceType,
        hotspotId,
        status: 'active'
      });

      logger.info(`Device registered: ${deviceId} by user ${userId}`);

      res.status(201).json({
        success: true,
        device: {
          id: device.id,
          deviceType: device.deviceType,
          hotspotId: device.hotspotId,
          status: device.status,
          createdAt: device.createdAt
        }
      });
    } catch (error) {
      logger.error('Error registering device:', error);
      next(error);
    }
  };

  // Get user's devices
  getUserDevices = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const devices = await this.dbService.getUserDevices(userId);

      res.json({
        success: true,
        devices: devices.map(device => ({
          id: device.id,
          deviceType: device.deviceType,
          hotspotId: device.hotspotId,
          status: device.status,
          lastActive: device.lastActive,
          dataUsage: device.dataUsage,
          batteryLevel: device.batteryLevel,
          createdAt: device.createdAt
        }))
      });
    } catch (error) {
      logger.error('Error getting user devices:', error);
      next(error);
    }
  };

  // Update device status
  updateDeviceStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { error } = UpdateDeviceSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Validation error',
          details: error.details[0].message
        });
      }

      const { deviceId } = req.params;
      const { status, batteryLevel } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Verify ownership
      const device = await this.dbService.getDevice(deviceId);
      if (!device || device.userId !== userId) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      // Update on Stellar
      await this.stellarService.updateDeviceStatus(deviceId, status);

      // Update in database
      const updatedDevice = await this.dbService.updateDeviceStatus(
        deviceId,
        status,
        batteryLevel
      );

      logger.info(`Device ${deviceId} status updated to ${status} by user ${userId}`);

      res.json({
        success: true,
        device: {
          id: updatedDevice.id,
          status: updatedDevice.status,
          batteryLevel: updatedDevice.batteryLevel,
          lastActive: updatedDevice.lastActive
        }
      });
    } catch (error) {
      logger.error('Error updating device status:', error);
      next(error);
    }
  };

  // Record data transfer
  recordDataTransfer = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { deviceId, dataAmount } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Verify device ownership
      const device = await this.dbService.getDevice(deviceId);
      if (!device || device.userId !== userId) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      // Record transfer on Stellar
      const transferId = await this.stellarService.recordDataTransfer(
        deviceId,
        device.hotspotId,
        dataAmount
      );

      // Save to database
      const transfer = await this.dbService.createDataTransfer({
        id: transferId,
        deviceId,
        hotspotId: device.hotspotId,
        dataAmount,
        userId
      });

      // Update device data usage
      await this.dbService.updateDeviceDataUsage(deviceId, dataAmount);

      logger.info(`Data transfer recorded: ${transferId} for device ${deviceId}`);

      res.status(201).json({
        success: true,
        transfer: {
          id: transfer.id,
          deviceId: transfer.deviceId,
          dataAmount: transfer.dataAmount,
          timestamp: transfer.timestamp
        }
      });
    } catch (error) {
      logger.error('Error recording data transfer:', error);
      next(error);
    }
  };

  // Get device data usage
  getDeviceUsage = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { deviceId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Verify ownership
      const device = await this.dbService.getDevice(deviceId);
      if (!device || device.userId !== userId) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      // Get usage data
      const usage = await this.dbService.getDeviceUsage(deviceId);
      const transfers = await this.dbService.getDeviceTransfers(deviceId);

      res.json({
        success: true,
        device: {
          id: device.id,
          deviceType: device.deviceType,
          totalDataUsage: device.dataUsage,
          lastActive: device.lastActive
        },
        usage,
        recentTransfers: transfers.slice(0, 10) // Last 10 transfers
      });
    } catch (error) {
      logger.error('Error getting device usage:', error);
      next(error);
    }
  };
}
