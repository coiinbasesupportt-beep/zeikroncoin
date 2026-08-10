import { Router, Response } from 'express';
import { db } from '../db.js';
import { hashPassword, comparePassword, generateTokens, authenticateJWT, AuthRequest } from '../auth.js';

export const authRouter = Router();

// POST /api/auth/register
authRouter.post('/register', (req, res) => {
  const { email, password, fullName, referralCode, kycDocumentType, kycDocumentNumber, idFrontUrl, idBackUrl, selfieUrl } = req.body;

  if (!email || !password || !fullName) {
    return res.status(400).json({ error: 'Email, password, and full name are required.' });
  }

  const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'An account with this email address already exists.' });
  }

  const userId = `usr_${Date.now()}`;
  const newReferralCode = `ZKC_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  const kycSubmitted = !!kycDocumentNumber;

  const newUser = {
    id: userId,
    email: email.toLowerCase(),
    passwordHash: hashPassword(password),
    fullName,
    role: 'CUSTOMER' as const,
    isVerified: true, // Auto-verify email
    twoFactorEnabled: false,
    referralCode: newReferralCode,
    referredBy: referralCode || undefined,
    status: 'ACTIVE' as const,
    kycStatus: (kycSubmitted ? 'PENDING' : 'NOT_STARTED') as any,
    kycLevel: kycSubmitted ? 1 : 0,
    kycDocumentType: kycDocumentType || undefined,
    kycDocumentNumber: kycDocumentNumber || undefined,
    idFrontUrl: idFrontUrl || undefined,
    idBackUrl: idBackUrl || undefined,
    selfieUrl: selfieUrl || undefined,
    kycSubmittedAt: kycSubmitted ? new Date().toISOString() : undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.users.push(newUser);

  // Generate Wallet for New User
  const randomAddress = `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
  db.wallets.push({
    id: `wal_${Date.now()}`,
    userId,
    address: randomAddress,
    chain: 'Ethereum',
    network: 'Sepolia',
    zkcBalance: 100, // Genesis Signup Bonus: 100 ZKC!
    ethBalance: 0.1,
    usdtBalance: 50.0,
    btcBalance: 0.0,
    isPrimary: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  // Welcome Notification
  db.notifications.push({
    id: `notif_${Date.now()}`,
    userId,
    title: 'Account Created & Genesis Bonus',
    message: 'Welcome to ZeikronCoin! 100 ZKC signup bonus has been credited to your wallet.',
    type: 'SUCCESS',
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  // Audit Log
  db.auditLogs.push({
    id: `log_${Date.now()}`,
    userId,
    action: 'USER_REGISTERED',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown',
    details: `User registered with email ${email}`,
    createdAt: new Date().toISOString(),
  });

  const tokens = generateTokens(newUser);

  return res.json({
    user: {
      id: newUser.id,
      email: newUser.email,
      fullName: newUser.fullName,
      role: newUser.role,
      isVerified: newUser.isVerified,
      twoFactorEnabled: newUser.twoFactorEnabled,
      referralCode: newUser.referralCode,
      status: newUser.status,
      kycStatus: newUser.kycStatus,
      kycLevel: newUser.kycLevel,
    },
    ...tokens,
  });
});

// POST /api/auth/login
authRouter.post('/login', (req, res) => {
  const { email, password, twoFactorCode } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  if (!comparePassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  if (user.status === 'FROZEN' || user.status === 'BANNED') {
    return res.status(403).json({ error: `Account is ${user.status.toLowerCase()}. Contact platform support.` });
  }

  if (user.twoFactorEnabled && !twoFactorCode) {
    return res.json({ requires2FA: true, userId: user.id });
  }

  db.auditLogs.push({
    id: `log_${Date.now()}`,
    userId: user.id,
    action: 'USER_LOGIN',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown',
    details: `Successful login for ${user.email}`,
    createdAt: new Date().toISOString(),
  });

  const tokens = generateTokens(user);

  return res.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isVerified: user.isVerified,
      twoFactorEnabled: user.twoFactorEnabled,
      referralCode: user.referralCode,
      status: user.status,
      kycStatus: user.kycStatus,
      kycLevel: user.kycLevel,
    },
    ...tokens,
  });
});

// POST /api/auth/google
authRouter.post('/google', (req, res) => {
  const { email, fullName, uid } = req.body;

  if (!email || !uid) {
    return res.status(400).json({ error: 'Email and Google UID are required.' });
  }

  let user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    // Register new user via Google
    const userId = `usr_${Date.now()}`;
    const newReferralCode = `ZKC_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    user = {
      id: userId,
      email: email.toLowerCase(),
      passwordHash: hashPassword(uid), // Mock password hash with Google UID for now
      fullName: fullName || email.split('@')[0],
      role: 'CUSTOMER' as const,
      isVerified: true,
      twoFactorEnabled: false,
      referralCode: newReferralCode,
      status: 'ACTIVE' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.users.push(user);

    // Generate Wallet for New User
    const randomAddress = `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
    db.wallets.push({
      id: `wal_${Date.now()}`,
      userId,
      address: randomAddress,
      chain: 'Ethereum',
      network: 'Sepolia',
      zkcBalance: 100, // Genesis Signup Bonus: 100 ZKC!
      ethBalance: 0.1,
      usdtBalance: 50.0,
      btcBalance: 0.0,
      isPrimary: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    db.notifications.push({
      id: `notif_${Date.now()}`,
      userId,
      title: 'Account Created via Google',
      message: 'Welcome to ZeikronCoin! 100 ZKC signup bonus has been credited to your wallet.',
      type: 'SUCCESS',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  }

  if (user.status === 'FROZEN' || user.status === 'BANNED') {
    return res.status(403).json({ error: `Account is ${user.status.toLowerCase()}. Contact platform support.` });
  }

  db.auditLogs.push({
    id: `log_${Date.now()}`,
    userId: user.id,
    action: 'USER_LOGIN_GOOGLE',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown',
    details: `Successful Google login for ${user.email}`,
    createdAt: new Date().toISOString(),
  });

  const tokens = generateTokens(user);

  return res.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isVerified: user.isVerified,
      twoFactorEnabled: user.twoFactorEnabled,
      referralCode: user.referralCode,
      status: user.status,
      kycStatus: user.kycStatus,
      kycLevel: user.kycLevel,
    },
    ...tokens,
  });
});

// POST /api/auth/verify-id
authRouter.post('/verify-id', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const {
    documentType = 'PASSPORT',
    documentNumber,
    idFrontUrl,
    idBackUrl,
    selfieUrl,
    autoVerify = true,
  } = req.body;

  if (!documentNumber) {
    return res.status(400).json({ error: 'Government ID document number is required.' });
  }

  const dbUser = db.users.find((u) => u.id === user.id);
  if (!dbUser) {
    return res.status(404).json({ error: 'User account not found.' });
  }

  dbUser.kycDocumentType = documentType;
  dbUser.kycDocumentNumber = documentNumber;
  dbUser.idFrontUrl = idFrontUrl || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=400&q=80';
  dbUser.idBackUrl = idBackUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&q=80';
  dbUser.selfieUrl = selfieUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
  dbUser.kycSubmittedAt = new Date().toISOString();

  if (autoVerify) {
    dbUser.kycStatus = 'VERIFIED';
    dbUser.kycLevel = 2;
    dbUser.kycVerifiedAt = new Date().toISOString();
    dbUser.kycRejectionReason = undefined;

    db.notifications.push({
      id: `notif_${Date.now()}`,
      userId: user.id,
      title: 'Identity Verification Approved',
      message: `Your ${documentType.replace('_', ' ')} (${documentNumber}) has been verified. Higher daily withdrawal limits unlocked!`,
      type: 'SUCCESS',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  } else {
    dbUser.kycStatus = 'PENDING';
    dbUser.kycLevel = 1;

    db.notifications.push({
      id: `notif_${Date.now()}`,
      userId: user.id,
      title: 'ID Documents Received',
      message: 'Your government ID documents have been received and are under automated security review.',
      type: 'INFO',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  }

  dbUser.updatedAt = new Date().toISOString();

  db.auditLogs.push({
    id: `log_${Date.now()}`,
    userId: user.id,
    action: 'USER_SUBMITTED_KYC',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown',
    details: `Customer submitted ${documentType} (${documentNumber}). Status: ${dbUser.kycStatus}`,
    createdAt: new Date().toISOString(),
  });

  return res.json({
    message: dbUser.kycStatus === 'VERIFIED' ? 'ID Verification successful!' : 'ID Verification submitted for review.',
    user: {
      id: dbUser.id,
      email: dbUser.email,
      fullName: dbUser.fullName,
      role: dbUser.role,
      isVerified: dbUser.isVerified,
      twoFactorEnabled: dbUser.twoFactorEnabled,
      referralCode: dbUser.referralCode,
      status: dbUser.status,
      kycStatus: dbUser.kycStatus,
      kycLevel: dbUser.kycLevel,
    },
  });
});

// GET /api/auth/me
authRouter.get('/me', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const wallet = db.wallets.find((w) => w.userId === user.id);

  return res.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isVerified: user.isVerified,
      twoFactorEnabled: user.twoFactorEnabled,
      referralCode: user.referralCode,
      avatarUrl: user.avatarUrl,
      status: user.status,
      kycStatus: user.kycStatus,
      kycLevel: user.kycLevel,
    },
    wallet,
  });
});


// POST /api/auth/change-password
authRouter.post('/change-password', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return res.status(400).json({ error: 'Old password and new password are required.' });
  }

  if (!comparePassword(oldPassword, user.passwordHash)) {
    return res.status(400).json({ error: 'Current password does not match.' });
  }

  user.passwordHash = hashPassword(newPassword);
  user.updatedAt = new Date().toISOString();

  db.auditLogs.push({
    id: `log_${Date.now()}`,
    userId: user.id,
    action: 'PASSWORD_CHANGED',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown',
    details: 'User updated their security password',
    createdAt: new Date().toISOString(),
  });

  return res.json({ message: 'Password changed successfully.' });
});

// POST /api/auth/toggle-2fa
authRouter.post('/toggle-2fa', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  user.twoFactorEnabled = !user.twoFactorEnabled;
  user.updatedAt = new Date().toISOString();

  return res.json({
    twoFactorEnabled: user.twoFactorEnabled,
    message: user.twoFactorEnabled ? 'Two-Factor Authentication enabled.' : 'Two-Factor Authentication disabled.',
  });
});
