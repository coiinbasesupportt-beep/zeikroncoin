import { Router, Response } from 'express';
import { db } from '../db.js';
import { authenticateJWT, AuthRequest } from '../auth.js';

export const depositRouter = Router();

// GET /api/deposits (Customer list)
depositRouter.get('/', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const deposits = db.deposits.filter((d) => d.userId === user.id);
  deposits.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return res.json({ deposits });
});

// POST /api/deposits (Initiate deposit)
depositRouter.post('/', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { currency, amount, txHash, gateway = 'WALLET_CONNECT' } = req.body;

  if (!currency || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Valid currency and deposit amount are required.' });
  }

  const generatedTxHash = txHash || `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

  const deposit = {
    id: `dep_${Date.now()}`,
    userId: user.id,
    txHash: generatedTxHash,
    currency: currency.toUpperCase(),
    amount: parseFloat(amount),
    status: 'COMPLETED' as const, // Auto-complete deposit for web3 live experience
    gateway,
    createdAt: new Date().toISOString(),
    approvedAt: new Date().toISOString(),
  };

  db.deposits.unshift(deposit);

  // Credit user wallet balance
  const wallet = db.wallets.find((w) => w.userId === user.id);
  if (wallet) {
    const curr = currency.toUpperCase();
    if (curr === 'ZKC') wallet.zkcBalance += deposit.amount;
    else if (curr === 'ETH') wallet.ethBalance += deposit.amount;
    else if (curr === 'USDT') wallet.usdtBalance += deposit.amount;
    else if (curr === 'BTC') wallet.btcBalance += deposit.amount;
  }

  // Create Transaction Record
  db.transactions.unshift({
    id: `tx_${Date.now()}`,
    userId: user.id,
    walletId: wallet?.id,
    type: 'DEPOSIT',
    txHash: deposit.txHash,
    currency: deposit.currency,
    amount: deposit.amount,
    fee: 0,
    status: 'COMPLETED',
    toAddress: wallet?.address,
    createdAt: new Date().toISOString(),
  });

  // Notification
  db.notifications.push({
    id: `notif_${Date.now()}`,
    userId: user.id,
    title: 'Deposit Confirmed',
    message: `Your deposit of ${deposit.amount} ${deposit.currency} was confirmed and credited to your balance.`,
    type: 'SUCCESS',
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  return res.json({ message: 'Deposit successful.', deposit });
});
