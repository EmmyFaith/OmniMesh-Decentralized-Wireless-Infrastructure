import { Router } from 'express';
import { HotspotController } from '../controllers/hotspotController';
import { authenticateToken } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { CreateHotspotSchema, UpdateHotspotSchema } from '../types/validation';

const router = Router();
const hotspotController = new HotspotController();

// Apply authentication to all routes
router.use(authenticateToken);

// POST /api/hotspots - Register new hotspot
router.post('/', 
  validateRequest(CreateHotspotSchema),
  hotspotController.registerHotspot
);

// GET /api/hotspots - Get user's hotspots
router.get('/', hotspotController.getUserHotspots);

// GET /api/hotspots/active - Get all active hotspots (public)
router.get('/active', hotspotController.getActiveHotspots);

// PUT /api/hotspots/:hotspotId/status - Update hotspot status
router.put('/:hotspotId/status',
  validateRequest(UpdateHotspotSchema),
  hotspotController.updateHotspotStatus
);

// POST /api/hotspots/:hotspotId/heartbeat - Send heartbeat
router.post('/:hotspotId/heartbeat', hotspotController.sendHeartbeat);

export default router;
