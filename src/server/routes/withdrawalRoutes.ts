import { Router, Response } from 'express';
import { db } from '../db.js';
import { authenticateJWT, AuthRequest } from '../auth.js';

export const withdrawalRouter = Router();

// GET /api/withdrawals (User history)
withdrawalRouter.get('/', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const withdrawals = db.withdrawals.filter((w) => w.userId === user.id);
  withdrawals.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return res.json({ withdrawals });
});

// POST /api/withdrawals (Request withdrawal)
withdrawalRouter.post('/', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { walletAddress, currency, amount } = req.body;

  if (!walletAddress || !currency || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Valid wallet address, currency, and withdrawal amount are required.' });
  }

  const wallet = db.wallets.find((w) => w.userId === user.id);
  if (!wallet) {
    return res.status(404).json({ error: 'User wallet not found.' });
  }

  const curr = currency.toUpperCase();
  let available = 0;
  if (curr === 'ZKC') available = wallet.zkcBalance;
  else if (curr === 'ETH') available = wallet.ethBalance;
  else if (curr === 'USDT') available = wallet.usdtBalance;
  else if (curr === 'BTC') available = wallet.btcBalance;

  const fee = curr === 'ZKC' ? 1.5 : curr === 'USDT' ? 2.0 : 0.002;
  const totalDeduction = amount + fee;

  if (available < totalDeduction) {
    return res.status(400).json({
      error: `Insufficient balance including network fee (${fee} ${curr}). Available: ${available} ${curr}`,
    });
  }

  // Reserve balance
  if (curr === 'ZKC') wallet.zkcBalance -= totalDeduction;
  else if (curr === 'ETH') wallet.ethBalance -= totalDeduction;
  else if (curr === 'USDT') wallet.usdtBalance -= totalDeduction;
  else if (curr === 'BTC') wallet.btcBalance -= totalDeduction;

  const withdrawal = {
    id: `wd_${Date.now()}`,
    userId: user.id,
    walletAddress,
    currency: curr,
    amount,
    fee,
    status: 'PENDING' as const,
    createdAt: new Date().toISOString(),
  };

  db.withdrawals.unshift(withdrawal);

  // Record Transaction
  db.transactions.unshift({
    id: `tx_${Date.now()}`,
    userId: user.id,
    walletId: wallet.id,
    type: 'WITHDRAWAL',
    txHash: undefined,
    currency: curr,
    amount,
    fee,
    status: 'PENDING',
    fromAddress: wallet.address,
    toAddress: walletAddress,
    createdAt: new Date().toISOString(),
  });

  // Notification
  db.notifications.push({
    id: `notif_${Date.now()}`,
    userId: user.id,
    title: 'Withdrawal Submitted',
    message: `Withdrawal request for ${amount} ${curr} submitted. Pending admin security approval.`,
    type: 'INFO',
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  return res.json({
    message: 'Withdrawal request submitted successfully.',
    withdrawal,
  });
});
