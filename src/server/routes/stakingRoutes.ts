import { Router, Response } from 'express';
import { db } from '../db.js';
import { authenticateJWT, AuthRequest } from '../auth.js';

export const stakingRouter = Router();

export interface StakingPool {
  id: string;
  name: string;
  lockDays: number;
  apr: number;
  minStake: number;
  badge?: string;
  description: string;
}

export interface UserStakePosition {
  id: string;
  userId: string;
  poolId: string;
  poolName: string;
  stakedAmount: number;
  apr: number;
  lockDays: number;
  earnedRewards: number;
  stakedAt: string;
  unlocksAt: string;
  status: 'ACTIVE' | 'UNSTAKED' | 'CLAIMED';
}

// In-memory staking positions store attached to mock db
export const userStakesStore: UserStakePosition[] = [
  {
    id: 'stake_seed_1',
    userId: 'usr_customer1',
    poolId: 'pool_90',
    poolName: '90-Day VIP Vault',
    stakedAmount: 250,
    apr: 22.8,
    lockDays: 90,
    earnedRewards: 12.45,
    stakedAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(), // 20 days ago
    unlocksAt: new Date(Date.now() + 70 * 24 * 3600 * 1000).toISOString(), // 70 days remaining
    status: 'ACTIVE',
  },
];

export const STAKING_POOLS: StakingPool[] = [
  {
    id: 'pool_flexi',
    name: 'Flexi-Staking',
    lockDays: 0,
    apr: 8.5,
    minStake: 10,
    badge: 'Flexible',
    description: 'No lockup period. Unstake anytime with zero penalty.',
  },
  {
    id: 'pool_30',
    name: '30-Day Growth',
    lockDays: 30,
    apr: 14.2,
    minStake: 50,
    badge: 'Popular',
    description: '1 month lockup with auto-compounding reward boost.',
  },
  {
    id: 'pool_90',
    name: '90-Day VIP Vault',
    lockDays: 90,
    apr: 22.8,
    minStake: 100,
    badge: 'High Yield',
    description: 'Quarterly lockup yielding premium ZKC rewards.',
  },
  {
    id: 'pool_365',
    name: '365-Day Genesis Stake',
    lockDays: 365,
    apr: 38.5,
    minStake: 250,
    badge: 'Max Rewards',
    description: 'Annual lockup with 3x DAO governance voting weight.',
  },
];

// GET /api/staking/overview
stakingRouter.get('/overview', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  let wallet = db.wallets.find((w) => w.userId === user.id);

  if (!wallet) {
    wallet = {
      id: `wal_${Date.now()}`,
      userId: user.id,
      address: `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
      chain: 'Ethereum',
      network: 'Sepolia',
      zkcBalance: 500,
      ethBalance: 0.5,
      usdtBalance: 100,
      btcBalance: 0.01,
      isPrimary: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.wallets.push(wallet);
  }

  const userActiveStakes = userStakesStore.filter(
    (s) => s.userId === user.id && s.status === 'ACTIVE'
  );

  // Update earned rewards based on elapsed time
  const updatedStakes = userActiveStakes.map((stake) => {
    const elapsedDays = (Date.now() - new Date(stake.stakedAt).getTime()) / (1000 * 3600 * 24);
    const dailyRate = (stake.stakedAmount * (stake.apr / 100)) / 365;
    const computedRewards = Math.max(stake.earnedRewards, +(dailyRate * elapsedDays).toFixed(4));
    stake.earnedRewards = computedRewards;
    return stake;
  });

  const totalStaked = updatedStakes.reduce((acc, s) => acc + s.stakedAmount, 0);
  const totalRewards = updatedStakes.reduce((acc, s) => acc + s.earnedRewards, 0);

  return res.json({
    success: true,
    availableBalance: wallet.zkcBalance,
    totalStaked,
    totalRewards,
    pools: STAKING_POOLS,
    activeStakes: updatedStakes,
  });
});

// POST /api/staking/stake
stakingRouter.post('/stake', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { poolId, amount } = req.body;

  if (!poolId || !amount || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'Valid pool ID and positive amount required.' });
  }

  const pool = STAKING_POOLS.find((p) => p.id === poolId);
  if (!pool) {
    return res.status(404).json({ error: 'Staking pool not found.' });
  }

  if (amount < pool.minStake) {
    return res.status(400).json({ error: `Minimum stake for ${pool.name} is ${pool.minStake} ZKC.` });
  }

  const wallet = db.wallets.find((w) => w.userId === user.id);
  if (!wallet || wallet.zkcBalance < amount) {
    return res.status(400).json({ error: `Insufficient ZKC balance. Available: ${wallet?.zkcBalance || 0} ZKC.` });
  }

  // Deduct ZKC balance
  wallet.zkcBalance -= amount;

  const now = new Date();
  const unlocksAt = new Date(now.getTime() + pool.lockDays * 24 * 3600 * 1000);

  const newPosition: UserStakePosition = {
    id: `stake_${Date.now()}`,
    userId: user.id,
    poolId: pool.id,
    poolName: pool.name,
    stakedAmount: amount,
    apr: pool.apr,
    lockDays: pool.lockDays,
    earnedRewards: 0,
    stakedAt: now.toISOString(),
    unlocksAt: unlocksAt.toISOString(),
    status: 'ACTIVE',
  };

  userStakesStore.push(newPosition);

  // Record ledger transaction
  db.transactions.push({
    id: `tx_${Date.now()}`,
    userId: user.id,
    walletId: wallet.id,
    type: 'SWAP',
    txHash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
    currency: 'ZKC',
    amount: amount,
    fee: 0,
    status: 'COMPLETED',
    metadata: `Staked in ${pool.name} (${pool.apr}% APR)`,
    createdAt: now.toISOString(),
  });

  // Notification
  db.notifications.push({
    id: `notif_${Date.now()}`,
    userId: user.id,
    title: 'ZKC Staking Activated',
    message: `Successfully locked ${amount} ZKC in ${pool.name} at ${pool.apr}% APR!`,
    type: 'SUCCESS',
    isRead: false,
    createdAt: now.toISOString(),
  });

  return res.json({
    success: true,
    message: `Successfully staked ${amount} ZKC at ${pool.apr}% APR`,
    position: newPosition,
    remainingBalance: wallet.zkcBalance,
  });
});

// POST /api/staking/claim
stakingRouter.post('/claim', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { stakeId } = req.body;

  const position = userStakesStore.find((s) => s.id === stakeId && s.userId === user.id && s.status === 'ACTIVE');
  if (!position) {
    return res.status(404).json({ error: 'Active stake position not found.' });
  }

  if (position.earnedRewards <= 0) {
    return res.status(400).json({ error: 'No accumulated rewards available to claim.' });
  }

  const claimAmount = +position.earnedRewards.toFixed(4);
  position.earnedRewards = 0;

  const wallet = db.wallets.find((w) => w.userId === user.id);
  if (wallet) {
    wallet.zkcBalance += claimAmount;
  }

  // Record reward transaction
  db.transactions.push({
    id: `tx_${Date.now()}`,
    userId: user.id,
    walletId: wallet?.id,
    type: 'STAKING_REWARD',
    txHash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
    currency: 'ZKC',
    amount: claimAmount,
    fee: 0,
    status: 'COMPLETED',
    metadata: `Claimed staking yield from ${position.poolName}`,
    createdAt: new Date().toISOString(),
  });

  return res.json({
    success: true,
    claimedAmount: claimAmount,
    newZkcBalance: wallet?.zkcBalance || 0,
    message: `Successfully claimed ${claimAmount} ZKC staking rewards!`,
  });
});

// POST /api/staking/unstake
stakingRouter.post('/unstake', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { stakeId } = req.body;

  const position = userStakesStore.find((s) => s.id === stakeId && s.userId === user.id && s.status === 'ACTIVE');
  if (!position) {
    return res.status(404).json({ error: 'Active stake position not found.' });
  }

  const now = new Date();
  const unlocksAt = new Date(position.unlocksAt);
  const isEarly = now < unlocksAt && position.lockDays > 0;

  let penaltyFee = 0;
  if (isEarly) {
    penaltyFee = +(position.stakedAmount * 0.05).toFixed(2); // 5% early unstake penalty
  }

  const returnedPrincipal = position.stakedAmount - penaltyFee;
  const totalPayout = returnedPrincipal + position.earnedRewards;

  position.status = 'UNSTAKED';

  const wallet = db.wallets.find((w) => w.userId === user.id);
  if (wallet) {
    wallet.zkcBalance += totalPayout;
  }

  // Record transaction
  db.transactions.push({
    id: `tx_${Date.now()}`,
    userId: user.id,
    walletId: wallet?.id,
    type: 'TRANSFER_RECEIVE',
    txHash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
    currency: 'ZKC',
    amount: totalPayout,
    fee: penaltyFee,
    status: 'COMPLETED',
    metadata: `Unstaked ${position.stakedAmount} ZKC from ${position.poolName}${isEarly ? ' (5% Early Penalty Applied)' : ''}`,
    createdAt: new Date().toISOString(),
  });

  return res.json({
    success: true,
    returnedPrincipal,
    claimedRewards: position.earnedRewards,
    penaltyFee,
    totalPayout,
    newZkcBalance: wallet?.zkcBalance || 0,
    message: `Successfully unstaked ${position.stakedAmount} ZKC!`,
  });
});
