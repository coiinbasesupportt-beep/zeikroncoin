import { Router, Response } from 'express';
import { db } from '../db.js';
import { authenticateJWT, requireRole, AuthRequest } from '../auth.js';

export const adminRouter = Router();

// Protect all admin endpoints with ADMIN role check
adminRouter.use(authenticateJWT, requireRole(['ADMIN', 'SUPER_ADMIN']));

// GET /api/admin/dashboard
adminRouter.get('/dashboard', (req: AuthRequest, res: Response) => {
  const totalUsers = db.users.length;
  const activeUsers = db.users.filter((u) => u.status === 'ACTIVE').length;
  const pendingWithdrawals = db.withdrawals.filter((w) => w.status === 'PENDING').length;
  const pendingDeposits = db.deposits.filter((d) => d.status === 'PENDING').length;
  const openTickets = db.supportTickets.filter((t) => t.status === 'OPEN').length;

  const totalZkcDistributed = db.wallets.reduce((acc, w) => acc + w.zkcBalance, 0);

  return res.json({
    kpis: {
      totalUsers,
      activeUsers,
      pendingWithdrawals,
      pendingDeposits,
      openTickets,
      totalZkcDistributed,
    },
    contractState: db.contractState,
  });
});

// GET /api/admin/users
adminRouter.get('/users', (req: AuthRequest, res: Response) => {
  const usersWithWallets = db.users.map((u) => {
    const wallet = db.wallets.find((w) => w.userId === u.id);
    return {
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      status: u.status,
      isVerified: u.isVerified,
      twoFactorEnabled: u.twoFactorEnabled,
      referralCode: u.referralCode,
      createdAt: u.createdAt,
      wallet: wallet
        ? {
            address: wallet.address,
            zkcBalance: wallet.zkcBalance,
            ethBalance: wallet.ethBalance,
            usdtBalance: wallet.usdtBalance,
          }
        : null,
    };
  });

  return res.json({ users: usersWithWallets });
});


// POST /api/admin/users/:id/status
adminRouter.post('/users/:id/status', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['ACTIVE', 'FROZEN', 'BANNED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  const user = db.users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  user.status = status;
  user.updatedAt = new Date().toISOString();

  db.auditLogs.push({
    id: `log_${Date.now()}`,
    userId: req.user!.id,
    action: 'ADMIN_UPDATE_USER_STATUS',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown',
    details: `Admin changed status of ${user.email} to ${status}`,
    createdAt: new Date().toISOString(),
  });

  return res.json({ message: `User status changed to ${status}`, user });
});

// POST /api/admin/users/:id/role
adminRouter.post('/users/:id/role', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!['CUSTOMER', 'ADMIN', 'SUPER_ADMIN'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role value.' });
  }

  const user = db.users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  user.role = role;
  user.updatedAt = new Date().toISOString();

  return res.json({ message: `User role updated to ${role}`, user });
});

// GET /api/admin/withdrawals
adminRouter.get('/withdrawals', (req: AuthRequest, res: Response) => {
  const withdrawals = db.withdrawals.map((w) => {
    const u = db.users.find((usr) => usr.id === w.userId);
    return {
      ...w,
      userEmail: u?.email || 'Unknown',
      userFullName: u?.fullName || 'Unknown',
    };
  });
  return res.json({ withdrawals });
});

// POST /api/admin/withdrawals/:id/approve
adminRouter.post('/withdrawals/:id/approve', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const withdrawal = db.withdrawals.find((w) => w.id === id);

  if (!withdrawal) {
    return res.status(404).json({ error: 'Withdrawal not found.' });
  }

  if (withdrawal.status !== 'PENDING') {
    return res.status(400).json({ error: `Withdrawal already processed (${withdrawal.status}).` });
  }

  withdrawal.status = 'COMPLETED';
  withdrawal.processedAt = new Date().toISOString();

  // Notify user
  db.notifications.push({
    id: `notif_${Date.now()}`,
    userId: withdrawal.userId,
    title: 'Withdrawal Approved & Sent',
    message: `Your withdrawal of ${withdrawal.amount} ${withdrawal.currency} has been approved and broadcast to the blockchain.`,
    type: 'SUCCESS',
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  db.auditLogs.push({
    id: `log_${Date.now()}`,
    userId: req.user!.id,
    action: 'ADMIN_APPROVE_WITHDRAWAL',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown',
    details: `Approved withdrawal ${withdrawal.id} for ${withdrawal.amount} ${withdrawal.currency}`,
    createdAt: new Date().toISOString(),
  });

  return res.json({ message: 'Withdrawal approved.', withdrawal });
});

// POST /api/admin/withdrawals/:id/reject
adminRouter.post('/withdrawals/:id/reject', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { reason = 'Security risk flags triggered' } = req.body;

  const withdrawal = db.withdrawals.find((w) => w.id === id);
  if (!withdrawal) {
    return res.status(404).json({ error: 'Withdrawal not found.' });
  }

  if (withdrawal.status !== 'PENDING') {
    return res.status(400).json({ error: 'Withdrawal already processed.' });
  }

  withdrawal.status = 'REJECTED';
  withdrawal.rejectionReason = reason;

  // Refund user wallet
  const wallet = db.wallets.find((w) => w.userId === withdrawal.userId);
  if (wallet) {
    const refund = withdrawal.amount + withdrawal.fee;
    const curr = withdrawal.currency;
    if (curr === 'ZKC') wallet.zkcBalance += refund;
    else if (curr === 'ETH') wallet.ethBalance += refund;
    else if (curr === 'USDT') wallet.usdtBalance += refund;
    else if (curr === 'BTC') wallet.btcBalance += refund;
  }

  db.notifications.push({
    id: `notif_${Date.now()}`,
    userId: withdrawal.userId,
    title: 'Withdrawal Rejected',
    message: `Your withdrawal of ${withdrawal.amount} ${withdrawal.currency} was rejected. Reason: ${reason}. Reserved funds were refunded.`,
    type: 'ALERT',
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  return res.json({ message: 'Withdrawal rejected and refunded.', withdrawal });
});

// POST /api/admin/contract/mint
adminRouter.post('/contract/mint', (req: AuthRequest, res: Response) => {
  const { recipientAddress, amount } = req.body;

  if (!recipientAddress || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Valid recipient address and amount are required.' });
  }

  if (db.contractState.totalSupply + amount > db.contractState.maxSupply) {
    return res.status(400).json({ error: 'Minting exceeds Max Token Supply limit (1,000,000,000 ZKC).' });
  }

  db.contractState.totalSupply += amount;

  // Credit target wallet if local address
  const targetWallet = db.wallets.find((w) => w.address.toLowerCase() === recipientAddress.toLowerCase());
  if (targetWallet) {
    targetWallet.zkcBalance += amount;
  }

  db.auditLogs.push({
    id: `log_${Date.now()}`,
    userId: req.user!.id,
    action: 'ADMIN_MINT_ZKC',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown',
    details: `Minted ${amount} ZKC to address ${recipientAddress}`,
    createdAt: new Date().toISOString(),
  });

  return res.json({
    message: `Successfully minted ${amount} ZKC`,
    contractState: db.contractState,
  });
});

// POST /api/admin/contract/pause
adminRouter.post('/contract/pause', (req: AuthRequest, res: Response) => {
  db.contractState.paused = !db.contractState.paused;

  db.auditLogs.push({
    id: `log_${Date.now()}`,
    userId: req.user!.id,
    action: 'ADMIN_TOGGLE_CONTRACT_PAUSE',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown',
    details: `Contract pause state set to ${db.contractState.paused}`,
    createdAt: new Date().toISOString(),
  });

  return res.json({
    message: `Smart contract ${db.contractState.paused ? 'PAUSED' : 'UNPAUSED'}`,
    contractState: db.contractState,
  });
});

// GET /api/admin/audit-logs
adminRouter.get('/audit-logs', (req: AuthRequest, res: Response) => {
  const logs = [...db.auditLogs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return res.json({ auditLogs: logs });
});
