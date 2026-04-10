import { Request, Response, NextFunction } from 'express';
import { StellarService } from '../services/stellarService';
import { DatabaseService } from '../services/databaseService';
import { logger } from '../utils/logger';
import { CreateHotspotSchema, UpdateHotspotSchema } from '../types/validation';

export class HotspotController {
  private stellarService: StellarService;
  private dbService: DatabaseService;

  constructor() {
    this.stellarService = new StellarService();
    this.dbService = new DatabaseService();
  }

  // Register a new hotspot
  registerHotspot = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { error } = CreateHotspotSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Validation error',
          details: error.details[0].message
        });
      }

      const { location, rewardRate } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Register hotspot on Stellar
      const hotspotId = await this.stellarService.registerHotspot(
        userId,
        location,
        rewardRate
      );

      // Save to database
      const hotspot = await this.dbService.createHotspot({
        id: hotspotId,
        userId,
        location,
        rewardRate,
        status: 'active'
      });

      logger.info(`Hotspot registered: ${hotspotId} by user ${userId}`);

      res.status(201).json({
        success: true,
        hotspot: {
          id: hotspot.id,
          location: hotspot.location,
          status: hotspot.status,
          rewardRate: hotspot.rewardRate,
          createdAt: hotspot.createdAt
        }
      });
    } catch (error) {
      logger.error('Error registering hotspot:', error);
      next(error);
    }
  };

  // Get user's hotspots
  getUserHotspots = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const hotspots = await this.dbService.getUserHotspots(userId);

      res.json({
        success: true,
        hotspots: hotspots.map(hotspot => ({
          id: hotspot.id,
          location: hotspot.location,
          status: hotspot.status,
          rewardRate: hotspot.rewardRate,
          createdAt: hotspot.createdAt,
          lastHeartbeat: hotspot.lastHeartbeat,
          connectedDevices: hotspot.connectedDevices
        }))
      });
    } catch (error) {
      logger.error('Error getting user hotspots:', error);
      next(error);
    }
  };

  // Update hotspot status
  updateHotspotStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { error } = UpdateHotspotSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Validation error',
          details: error.details[0].message
        });
      }

      const { hotspotId } = req.params;
      const { status } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Verify ownership
      const hotspot = await this.dbService.getHotspot(hotspotId);
      if (!hotspot || hotspot.userId !== userId) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      // Update on Stellar
      await this.stellarService.updateHotspotStatus(hotspotId, status);

      // Update in database
      const updatedHotspot = await this.dbService.updateHotspotStatus(hotspotId, status);

      logger.info(`Hotspot ${hotspotId} status updated to ${status} by user ${userId}`);

      res.json({
        success: true,
        hotspot: {
          id: updatedHotspot.id,
          status: updatedHotspot.status,
          updatedAt: updatedHotspot.updatedAt
        }
      });
    } catch (error) {
      logger.error('Error updating hotspot status:', error);
      next(error);
    }
  };

  // Send heartbeat
  sendHeartbeat = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { hotspotId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Verify ownership
      const hotspot = await this.dbService.getHotspot(hotspotId);
      if (!hotspot || hotspot.userId !== userId) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      // Send heartbeat to Stellar
      await this.stellarService.sendHeartbeat(hotspotId);

      // Update in database
      const updatedHotspot = await this.dbService.updateHeartbeat(hotspotId);

      logger.info(`Heartbeat received from hotspot ${hotspotId}`);

      res.json({
        success: true,
        heartbeat: {
          hotspotId: updatedHotspot.id,
          lastHeartbeat: updatedHotspot.lastHeartbeat
        }
      });
    } catch (error) {
      logger.error('Error sending heartbeat:', error);
      next(error);
    }
  };

  // Get all active hotspots (public endpoint)
  getActiveHotspots = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const hotspots = await this.dbService.getActiveHotspots();

      res.json({
        success: true,
        hotspots: hotspots.map(hotspot => ({
          id: hotspot.id,
          location: hotspot.location,
          status: hotspot.status,
          connectedDevices: hotspot.connectedDevices
        }))
      });
    } catch (error) {
      logger.error('Error getting active hotspots:', error);
      next(error);
    }
  };
}
