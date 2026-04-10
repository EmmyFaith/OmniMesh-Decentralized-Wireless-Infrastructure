import { Router } from 'express';
import { RewardController } from '../controllers/rewardController';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const rewardController = new RewardController();

// Apply authentication to all routes
router.use(authenticateToken);

// GET /api/rewards - Get user's rewards
router.get('/', rewardController.getUserRewards);

// POST /api/rewards/claim - Create reward claim
router.post('/claim', rewardController.createRewardClaim);

// PUT /api/rewards/:claimId/claim - Claim rewards
router.put('/:claimId/claim', rewardController.claimRewards);

// GET /api/rewards/pools - Get reward pools
router.get('/pools', rewardController.getRewardPools);

// GET /api/rewards/stats - Get reward statistics
router.get('/stats', rewardController.getRewardStats);

export default router;
