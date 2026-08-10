import { Router, Response } from 'express';
import { db } from '../db.js';

export const tokenRouter = Router();

// GET /api/tokens (Public market prices)
tokenRouter.get('/', (req, res) => {
  return res.json({
    tokens: db.tokens,
    contract: db.contractState,
  });
});

// GET /api/tokens/zkc-stats
tokenRouter.get('/zkc-stats', (req, res) => {
  const zkc = db.tokens.find((t) => t.symbol === 'ZKC') || {
    priceUsd: 2.45,
    change24h: 12.8,
    marketCapUsd: 245000000,
    volume24h: 18500000,
  };

  return res.json({
    ...zkc,
    totalSupply: db.contractState.totalSupply,
    maxSupply: db.contractState.maxSupply,
    contractAddress: db.contractState.ownerAddress,
    isPaused: db.contractState.paused,
  });
});
