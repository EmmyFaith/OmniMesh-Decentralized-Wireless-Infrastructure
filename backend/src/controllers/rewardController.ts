import { Request, Response, NextFunction } from 'express';
import { StellarService } from '../services/stellarService';
import { DatabaseService } from '../services/databaseService';
import { logger } from '../utils/logger';

export class RewardController {
  private stellarService: StellarService;
  private dbService: DatabaseService;

  constructor() {
    this.stellarService = new StellarService();
    this.dbService = new DatabaseService();
  }

  // Get user's rewards
  getUserRewards = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const rewards = await this.dbService.getUserRewards(userId);
      const totalEarned = rewards.reduce((sum, reward) => sum + reward.amount, 0);
      const pendingRewards = rewards
        .filter(r => r.status === 'pending')
        .reduce((sum, reward) => sum + reward.amount, 0);

      res.json({
        success: true,
        rewards: rewards.map(reward => ({
          id: reward.id,
          type: reward.type,
          amount: reward.amount,
          status: reward.status,
          hotspotId: reward.hotspotId,
          createdAt: reward.createdAt,
          claimedAt: reward.claimedAt
        })),
        summary: {
          totalEarned,
          pendingRewards,
          totalRewards: rewards.length
        }
      });
    } catch (error) {
      logger.error('Error getting user rewards:', error);
      next(error);
    }
  };

  // Create reward claim
  createRewardClaim = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { hotspotId, dataUnits, poolId } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Verify hotspot ownership
      const hotspot = await this.dbService.getHotspot(hotspotId);
      if (!hotspot || hotspot.userId !== userId) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      // Create claim on Stellar
      const claimId = await this.stellarService.createRewardClaim(
        hotspotId,
        dataUnits,
        poolId
      );

      // Save to database
      const claim = await this.dbService.createRewardClaim({
        id: claimId,
        userId,
        hotspotId,
        dataUnits,
        amount: dataUnits * hotspot.rewardRate,
        status: 'pending'
      });

      logger.info(`Reward claim created: ${claimId} for hotspot ${hotspotId}`);

      res.status(201).json({
        success: true,
        claim: {
          id: claim.id,
          hotspotId: claim.hotspotId,
          amount: claim.amount,
          dataUnits: claim.dataUnits,
          status: claim.status,
          createdAt: claim.createdAt
        }
      });
    } catch (error) {
      logger.error('Error creating reward claim:', error);
      next(error);
    }
  };

  // Claim rewards
  claimRewards = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { claimId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Verify claim ownership
      const claim = await this.dbService.getRewardClaim(claimId);
      if (!claim || claim.userId !== userId) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      if (claim.status !== 'pending') {
        return res.status(400).json({ error: 'Claim already processed' });
      }

      // Claim on Stellar
      await this.stellarService.claimRewards(claimId);

      // Update in database
      const updatedClaim = await this.dbService.updateRewardClaimStatus(
        claimId,
        'claimed'
      );

      logger.info(`Rewards claimed: ${claimId} by user ${userId}`);

      res.json({
        success: true,
        claim: {
          id: updatedClaim.id,
          amount: updatedClaim.amount,
          status: updatedClaim.status,
          claimedAt: updatedClaim.claimedAt
        }
      });
    } catch (error) {
      logger.error('Error claiming rewards:', error);
      next(error);
    }
  };

  // Get reward pools
  getRewardPools = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const pools = await this.stellarService.getActiveRewardPools();

      res.json({
        success: true,
        pools: pools.map(pool => ({
          id: pool.id,
          name: pool.name,
          totalAllocated: pool.totalAllocated,
          totalDistributed: pool.totalDistributed,
          rewardPerUnit: pool.rewardPerUnit,
          isActive: pool.isActive
        }))
      });
    } catch (error) {
      logger.error('Error getting reward pools:', error);
      next(error);
    }
  };

  // Get reward statistics
  getRewardStats = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const stats = await this.dbService.getUserRewardStats(userId);
      const networkStats = await this.dbService.getNetworkRewardStats();

      res.json({
        success: true,
        userStats: {
          totalEarned: stats.totalEarned,
          monthlyEarnings: stats.monthlyEarnings,
          pendingRewards: stats.pendingRewards,
          totalClaims: stats.totalClaims
        },
        networkStats: {
          totalDistributed: networkStats.totalDistributed,
          activeClaimants: networkStats.activeClaimants,
          averageReward: networkStats.averageReward
        }
      });
    } catch (error) {
      logger.error('Error getting reward stats:', error);
      next(error);
    }
  };
}
