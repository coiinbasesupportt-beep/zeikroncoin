import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { authRouter } from './src/server/routes/authRoutes.js';
import { walletRouter } from './src/server/routes/walletRoutes.js';
import { transactionRouter } from './src/server/routes/transactionRoutes.js';
import { depositRouter } from './src/server/routes/depositRoutes.js';
import { withdrawalRouter } from './src/server/routes/withdrawalRoutes.js';
import { adminRouter } from './src/server/routes/adminRoutes.js';
import { tokenRouter } from './src/server/routes/tokenRoutes.js';
import { supportRouter } from './src/server/routes/supportRoutes.js';
import { notificationRouter } from './src/server/routes/notificationRoutes.js';
import { newsRouter } from './src/server/routes/newsRoutes.js';
import { stakingRouter } from './src/server/routes/stakingRoutes.js';
import { systemRouter } from './src/server/routes/systemRoutes.js';

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || '3000', 10);

  // Security & Body Parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS Middleware
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // REST API Routes
  app.use('/api/auth', authRouter);
  app.use('/api/wallet', walletRouter);
  app.use('/api/transactions', transactionRouter);
  app.use('/api/deposits', depositRouter);
  app.use('/api/withdrawals', withdrawalRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/tokens', tokenRouter);
  app.use('/api/support', supportRouter);
  app.use('/api/notifications', notificationRouter);
  app.use('/api/news', newsRouter);
  app.use('/api/staking', stakingRouter);
  app.use('/api/system', systemRouter);

  // Health Check Endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Vite Middleware in Dev vs Static Files in Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 ZeikronCoin Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal Server Startup Error:', err);
  process.exit(1);
});
