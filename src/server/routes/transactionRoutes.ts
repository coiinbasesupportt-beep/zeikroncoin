import { Router, Response } from 'express';
import { db } from '../db.js';
import { authenticateJWT, AuthRequest } from '../auth.js';

export const transactionRouter = Router();

// GET /api/transactions
transactionRouter.get('/', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { type, currency, status, limit = '50' } = req.query;

  let txs = db.transactions.filter((t) => t.userId === user.id);

  if (type) {
    txs = txs.filter((t) => t.type === String(type));
  }
  if (currency) {
    txs = txs.filter((t) => t.currency.toUpperCase() === String(currency).toUpperCase());
  }
  if (status) {
    txs = txs.filter((t) => t.status === String(status));
  }

  txs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const max = parseInt(String(limit), 10) || 50;

  return res.json({
    transactions: txs.slice(0, max),
    totalCount: txs.length,
  });
});
