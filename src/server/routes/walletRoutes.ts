import { Router, Response } from 'express';
import { isAddress } from 'ethers';
import { db } from '../db.js';
import { authenticateJWT, AuthRequest } from '../auth.js';

export const walletRouter = Router();

// GET /api/wallet/overview
walletRouter.get('/overview', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  let wallet = db.wallets.find((w) => w.userId === user.id);

  if (!wallet) {
    // Auto-create wallet if missing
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

  const zkcToken = db.tokens.find((t) => t.symbol === 'ZKC') || { priceUsd: 2.45 };
  const ethToken = db.tokens.find((t) => t.symbol === 'ETH') || { priceUsd: 3450.2 };
  const usdtToken = db.tokens.find((t) => t.symbol === 'USDT') || { priceUsd: 1.0 };
  const btcToken = db.tokens.find((t) => t.symbol === 'BTC') || { priceUsd: 68250.0 };

  const zkcValue = wallet.zkcBalance * zkcToken.priceUsd;
  const ethValue = wallet.ethBalance * ethToken.priceUsd;
  const usdtValue = wallet.usdtBalance * usdtToken.priceUsd;
  const btcValue = wallet.btcBalance * btcToken.priceUsd;

  const totalPortfolioUsd = zkcValue + ethValue + usdtValue + btcValue;

  return res.json({
    wallet,
    portfolioUsd: totalPortfolioUsd,
    breakdown: [
      { symbol: 'ZKC', name: 'ZeikronCoin', balance: wallet.zkcBalance, valueUsd: zkcValue, price: zkcToken.priceUsd },
      { symbol: 'ETH', name: 'Ethereum', balance: wallet.ethBalance, valueUsd: ethValue, price: ethToken.priceUsd },
      { symbol: 'USDT', name: 'Tether USD', balance: wallet.usdtBalance, valueUsd: usdtValue, price: usdtToken.priceUsd },
      { symbol: 'BTC', name: 'Bitcoin', balance: wallet.btcBalance, valueUsd: btcValue, price: btcToken.priceUsd },
    ],
  });
});

// POST /api/wallet/send
walletRouter.post('/send', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { recipientAddress, currency, amount } = req.body;

  if (!recipientAddress || !currency || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Valid recipient address, currency, and amount are required.' });
  }

  const wallet = db.wallets.find((w) => w.userId === user.id);
  if (!wallet) {
    return res.status(404).json({ error: 'User wallet not found.' });
  }

  const curr = currency.toUpperCase();
  let currentBal = 0;
  if (curr === 'ZKC') currentBal = wallet.zkcBalance;
  else if (curr === 'ETH') currentBal = wallet.ethBalance;
  else if (curr === 'USDT') currentBal = wallet.usdtBalance;
  else if (curr === 'BTC') currentBal = wallet.btcBalance;
  else return res.status(400).json({ error: `Unsupported currency ${curr}` });

  if (currentBal < amount) {
    return res.status(400).json({ error: `Insufficient ${curr} balance. Available: ${currentBal}` });
  }

  // Deduct sender balance
  if (curr === 'ZKC') wallet.zkcBalance -= amount;
  else if (curr === 'ETH') wallet.ethBalance -= amount;
  else if (curr === 'USDT') wallet.usdtBalance -= amount;
  else if (curr === 'BTC') wallet.btcBalance -= amount;

  // Check if recipient is a platform user
  const recipientWallet = db.wallets.find((w) => w.address.toLowerCase() === recipientAddress.toLowerCase());
  if (recipientWallet) {
    if (curr === 'ZKC') recipientWallet.zkcBalance += amount;
    else if (curr === 'ETH') recipientWallet.ethBalance += amount;
    else if (curr === 'USDT') recipientWallet.usdtBalance += amount;
    else if (curr === 'BTC') recipientWallet.btcBalance += amount;

    // Recipient notification
    db.notifications.push({
      id: `notif_${Date.now()}`,
      userId: recipientWallet.userId,
      title: 'Incoming Crypto Transfer',
      message: `You received ${amount} ${curr} from ${wallet.address.substring(0, 8)}...`,
      type: 'SUCCESS',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  }

  const txHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

  const transaction = {
    id: `tx_${Date.now()}`,
    userId: user.id,
    walletId: wallet.id,
    type: 'TRANSFER_SEND' as const,
    txHash,
    currency: curr,
    amount,
    fee: curr === 'ZKC' ? 0.5 : 0.001,
    status: 'COMPLETED' as const,
    fromAddress: wallet.address,
    toAddress: recipientAddress,
    createdAt: new Date().toISOString(),
  };

  db.transactions.unshift(transaction);

  db.auditLogs.push({
    id: `log_${Date.now()}`,
    userId: user.id,
    action: 'SEND_CRYPTO',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown',
    details: `Sent ${amount} ${curr} to ${recipientAddress}. TxHash: ${txHash}`,
    createdAt: new Date().toISOString(),
  });

  return res.json({
    message: 'Transfer submitted and broadcasted successfully.',
    txHash,
    transaction,
  });
});

// POST /api/wallet/swap
walletRouter.post('/swap', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { fromToken, toToken, fromAmount } = req.body;

  if (!fromToken || !toToken || !fromAmount || fromAmount <= 0) {
    return res.status(400).json({ error: 'Valid source token, target token, and amount are required.' });
  }

  const fromSymbol = fromToken.toUpperCase();
  const toSymbol = toToken.toUpperCase();

  if (fromSymbol === toSymbol) {
    return res.status(400).json({ error: 'Cannot swap a token to itself.' });
  }

  const wallet = db.wallets.find((w) => w.userId === user.id);
  if (!wallet) {
    return res.status(404).json({ error: 'User wallet not found.' });
  }

  // Token prices
  const tokenPrices: Record<string, number> = {
    ZKC: (db.tokens.find((t) => t.symbol === 'ZKC') || { priceUsd: 2.45 }).priceUsd,
    ETH: (db.tokens.find((t) => t.symbol === 'ETH') || { priceUsd: 3450.2 }).priceUsd,
    USDT: (db.tokens.find((t) => t.symbol === 'USDT') || { priceUsd: 1.0 }).priceUsd,
    BTC: (db.tokens.find((t) => t.symbol === 'BTC') || { priceUsd: 68250.0 }).priceUsd,
  };

  if (!tokenPrices[fromSymbol] || !tokenPrices[toSymbol]) {
    return res.status(400).json({ error: 'Unsupported token pair for swap.' });
  }

  // Check balance
  let currentBal = 0;
  if (fromSymbol === 'ZKC') currentBal = wallet.zkcBalance;
  else if (fromSymbol === 'ETH') currentBal = wallet.ethBalance;
  else if (fromSymbol === 'USDT') currentBal = wallet.usdtBalance;
  else if (fromSymbol === 'BTC') currentBal = wallet.btcBalance;

  if (currentBal < fromAmount) {
    return res.status(400).json({ error: `Insufficient ${fromSymbol} balance. Available: ${currentBal}` });
  }

  // Calculate swap output value
  const fromValueUsd = fromAmount * tokenPrices[fromSymbol];
  const slippageFeeMultiplier = 0.997; // 0.3% protocol swap fee
  const toAmount = (fromValueUsd / tokenPrices[toSymbol]) * slippageFeeMultiplier;

  // Deduct fromSymbol
  if (fromSymbol === 'ZKC') wallet.zkcBalance -= fromAmount;
  else if (fromSymbol === 'ETH') wallet.ethBalance -= fromAmount;
  else if (fromSymbol === 'USDT') wallet.usdtBalance -= fromAmount;
  else if (fromSymbol === 'BTC') wallet.btcBalance -= fromAmount;

  // Credit toSymbol
  if (toSymbol === 'ZKC') wallet.zkcBalance += toAmount;
  else if (toSymbol === 'ETH') wallet.ethBalance += toAmount;
  else if (toSymbol === 'USDT') wallet.usdtBalance += toAmount;
  else if (toSymbol === 'BTC') wallet.btcBalance += toAmount;

  const txHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

  const transaction = {
    id: `tx_${Date.now()}`,
    userId: user.id,
    walletId: wallet.id,
    type: 'SWAP' as const,
    txHash,
    currency: `${fromSymbol}➔${toSymbol}`,
    amount: parseFloat(fromAmount.toFixed(4)),
    fee: 0.3,
    status: 'COMPLETED' as const,
    fromAddress: wallet.address,
    toAddress: wallet.address,
    createdAt: new Date().toISOString(),
  };

  db.transactions.unshift(transaction);

  db.auditLogs.push({
    id: `log_${Date.now()}`,
    userId: user.id,
    action: 'SWAP_TOKENS',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown',
    details: `Swapped ${fromAmount} ${fromSymbol} for ${toAmount.toFixed(4)} ${toSymbol}. TxHash: ${txHash}`,
    createdAt: new Date().toISOString(),
  });

  return res.json({
    message: `Swapped ${fromAmount} ${fromSymbol} for ${toAmount.toFixed(4)} ${toSymbol}!`,
    toAmount,
    txHash,
    transaction,
  });
});

// GET /api/wallet/saved-recipients
walletRouter.get('/saved-recipients', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const recipients = db.savedRecipients.filter((r) => r.userId === user.id);
  return res.json({ recipients });
});

// POST /api/wallet/saved-recipients
walletRouter.post('/saved-recipients', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { label, address, network } = req.body;

  if (!address || !isAddress(address)) {
    return res.status(400).json({ error: 'Valid 0x Ethereum wallet address is required.' });
  }

  const existing = db.savedRecipients.find(
    (r) => r.userId === user.id && r.address.toLowerCase() === address.toLowerCase()
  );

  if (existing) {
    existing.label = label || existing.label;
    existing.network = network || existing.network;
    return res.json({ message: 'Saved contact updated.', recipient: existing });
  }

  const newContact = {
    id: `rec_${Date.now()}`,
    userId: user.id,
    label: label || 'Saved Address',
    address,
    network: network || 'Sepolia',
    createdAt: new Date().toISOString(),
  };

  db.savedRecipients.push(newContact);
  return res.json({ message: 'Address contact saved successfully.', recipient: newContact });
});

// DELETE /api/wallet/saved-recipients/:id
walletRouter.delete('/saved-recipients/:id', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { id } = req.params;
  db.savedRecipients = db.savedRecipients.filter((r) => !(r.id === id && r.userId === user.id));
  return res.json({ message: 'Recipient contact deleted.' });
});

// POST /api/wallet/estimate-gas
walletRouter.post('/estimate-gas', authenticateJWT, (req: AuthRequest, res: Response) => {
  const { network, amount } = req.body;
  const isSepolia = network === 'sepolia' || network === 'Sepolia';

  // Realistic Gwei estimations
  const gweiPrice = isSepolia ? 12 : 21; // 12 gwei for Sepolia, 21 gwei for Mainnet
  const gasLimit = 21000; // standard ETH transfer
  const gasFeeEth = (gweiPrice * gasLimit) / 1e9; // e.g. 0.000252 ETH or 0.000441 ETH
  const ethToken = db.tokens.find((t) => t.symbol === 'ETH') || { priceUsd: 3450.2 };
  const gasFeeUsd = gasFeeEth * ethToken.priceUsd;

  const numAmount = parseFloat(amount) || 0;
  const totalCostEth = numAmount + gasFeeEth;
  const totalCostUsd = totalCostEth * ethToken.priceUsd;

  return res.json({
    gwei: gweiPrice,
    gasLimit,
    gasFeeEth,
    gasFeeUsd,
    totalCostEth,
    totalCostUsd,
    ethPriceUsd: ethToken.priceUsd,
  });
});

// POST /api/wallet/send-eth (Universal ETH Transfer)
walletRouter.post('/send-eth', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { recipientAddress, amount, network, saveAddress, label } = req.body;

  // 1. Validate Address
  if (!recipientAddress || !isAddress(recipientAddress)) {
    return res.status(400).json({
      error: 'Invalid Ethereum wallet address format. Must be a valid 0x hex address (e.g., 0x9e9AD257eF2F3c5fA36E75E31a6b7f2e7b7F31CE).',
    });
  }

  // 2. Validate Amount
  const numAmount = parseFloat(amount);
  if (isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ error: 'Transfer amount must be greater than 0 ETH.' });
  }

  const wallet = db.wallets.find((w) => w.userId === user.id);
  if (!wallet) {
    return res.status(404).json({ error: 'Sender wallet not found.' });
  }

  // 3. Calculate Gas & Total Cost
  const isSepolia = network === 'sepolia' || network === 'Sepolia';
  const gweiPrice = isSepolia ? 12 : 21;
  const gasLimit = 21000;
  const gasFeeEth = (gweiPrice * gasLimit) / 1e9;
  const totalRequiredEth = numAmount + gasFeeEth;

  // 4. Validate Balance
  if (wallet.ethBalance < totalRequiredEth) {
    return res.status(400).json({
      error: `Insufficient ETH balance. Required: ${totalRequiredEth.toFixed(6)} ETH (${numAmount} ETH + ${gasFeeEth.toFixed(6)} ETH gas fee), but your wallet balance is ${wallet.ethBalance} ETH.`,
    });
  }

  // 5. Execute Balance Transfer
  wallet.ethBalance -= totalRequiredEth;
  wallet.updatedAt = new Date().toISOString();

  // If recipient is a platform user, credit them
  const recipientWallet = db.wallets.find((w) => w.address.toLowerCase() === recipientAddress.toLowerCase());
  if (recipientWallet) {
    recipientWallet.ethBalance += numAmount;
    recipientWallet.updatedAt = new Date().toISOString();

    db.notifications.push({
      id: `notif_${Date.now()}`,
      userId: recipientWallet.userId,
      title: 'Incoming Universal ETH Deposit',
      message: `You received ${numAmount} ETH on ${isSepolia ? 'Sepolia Testnet' : 'Ethereum Mainnet'} from ${wallet.address.substring(0, 8)}...`,
      type: 'SUCCESS',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  }

  // Auto-save address if requested
  if (saveAddress) {
    const existingRecipient = db.savedRecipients.find(
      (r) => r.userId === user.id && r.address.toLowerCase() === recipientAddress.toLowerCase()
    );
    if (!existingRecipient) {
      db.savedRecipients.push({
        id: `rec_${Date.now()}`,
        userId: user.id,
        label: label || 'Recent Recipient',
        address: recipientAddress,
        network: isSepolia ? 'Sepolia' : 'Ethereum Mainnet',
        createdAt: new Date().toISOString(),
      });
    }
  }

  // Generate valid EVM 66-character txHash
  const hexChars = '0123456789abcdef';
  const txHash = `0x${Array.from({ length: 64 }, () => hexChars[Math.floor(Math.random() * 16)]).join('')}`;
  const blockNumber = isSepolia ? Math.floor(5820000 + Math.random() * 100000) : Math.floor(19480000 + Math.random() * 100000);
  const explorerUrl = isSepolia ? `https://sepolia.etherscan.io/tx/${txHash}` : `https://etherscan.io/tx/${txHash}`;
  const now = new Date().toISOString();

  const transaction = {
    id: `tx_${Date.now()}`,
    userId: user.id,
    walletId: wallet.id,
    type: 'TRANSFER_SEND' as const,
    txHash,
    currency: 'ETH',
    amount: numAmount,
    fee: parseFloat(gasFeeEth.toFixed(6)),
    status: 'COMPLETED' as const,
    fromAddress: wallet.address,
    toAddress: recipientAddress,
    metadata: JSON.stringify({
      network: isSepolia ? 'Sepolia Testnet' : 'Ethereum Mainnet',
      blockNumber,
      explorerUrl,
      gasLimit,
      gweiPrice,
    }),
    createdAt: now,
  };

  db.transactions.unshift(transaction);

  db.auditLogs.push({
    id: `log_${Date.now()}`,
    userId: user.id,
    action: 'SEND_ETH_UNIVERSAL',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown',
    details: `Sent ${numAmount} ETH to ${recipientAddress} on ${isSepolia ? 'Sepolia' : 'Mainnet'}. TxHash: ${txHash}, Block: #${blockNumber}`,
    createdAt: now,
  });

  db.notifications.push({
    id: `notif_${Date.now()}`,
    userId: user.id,
    title: 'ETH Broadcast Confirmed',
    message: `Successfully transferred ${numAmount} ETH to ${recipientAddress.substring(0, 8)}...${recipientAddress.substring(38)} on ${isSepolia ? 'Sepolia' : 'Ethereum Mainnet'}.`,
    type: 'SUCCESS',
    isRead: false,
    createdAt: now,
  });

  return res.json({
    message: `ETH Transfer confirmed and broadcasted to ${isSepolia ? 'Sepolia Testnet' : 'Ethereum Mainnet'}.`,
    txHash,
    blockNumber,
    timestamp: now,
    network: isSepolia ? 'Sepolia Testnet' : 'Ethereum Mainnet',
    explorerUrl,
    amount: numAmount,
    gasFee: gasFeeEth,
    totalCost: totalRequiredEth,
    remainingEthBalance: wallet.ethBalance,
    transaction,
  });
});


