import { Router } from 'express';
import { DeviceController } from '../controllers/deviceController';
import { authenticateToken } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { CreateDeviceSchema, UpdateDeviceSchema } from '../types/validation';

const router = Router();
const deviceController = new DeviceController();

// Apply authentication to all routes
router.use(authenticateToken);

// POST /api/devices - Register new device
router.post('/', 
  validateRequest(CreateDeviceSchema),
  deviceController.registerDevice
);

// GET /api/devices - Get user's devices
router.get('/', deviceController.getUserDevices);

// GET /api/devices/:deviceId/usage - Get device usage statistics
router.get('/:deviceId/usage', deviceController.getDeviceUsage);

// PUT /api/devices/:deviceId/status - Update device status
router.put('/:deviceId/status',
  validateRequest(UpdateDeviceSchema),
  deviceController.updateDeviceStatus
);

// POST /api/devices/transfer - Record data transfer
router.post('/transfer', deviceController.recordDataTransfer);

export default router;
