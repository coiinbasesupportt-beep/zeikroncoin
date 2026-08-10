import { PrismaClient } from '@prisma/client';
import { DEFAULT_TOKENS, DEFAULT_SETTINGS } from '../../database/seed.js';

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
  isVerified: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  avatarUrl?: string;
  referralCode: string;
  referredBy?: string;
  status: 'ACTIVE' | 'FROZEN' | 'BANNED';
  kycStatus?: 'NOT_STARTED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  kycLevel?: number;
  kycDocumentType?: 'PASSPORT' | 'DRIVERS_LICENSE' | 'NATIONAL_ID';
  kycDocumentNumber?: string;
  idFrontUrl?: string;
  idBackUrl?: string;
  selfieUrl?: string;
  kycSubmittedAt?: string;
  kycVerifiedAt?: string;
  kycRejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WalletRecord {
  id: string;
  userId: string;
  address: string;
  chain: string;
  network: string;
  zkcBalance: number;
  ethBalance: number;
  usdtBalance: number;
  btcBalance: number;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  walletId?: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER_SEND' | 'TRANSFER_RECEIVE' | 'STAKING_REWARD' | 'SWAP';
  txHash: string;
  currency: string;
  amount: number;
  fee: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'REJECTED' | 'FAILED';
  fromAddress?: string;
  toAddress?: string;
  metadata?: string;
  createdAt: string;
}

export interface TokenRecord {
  id: string;
  symbol: string;
  name: string;
  contractAddress: string;
  decimals: number;
  priceUsd: number;
  change24h: number;
  marketCapUsd: number;
  volume24h: number;
  isNative: boolean;
  logoUrl?: string;
}

export interface DepositRecord {
  id: string;
  userId: string;
  txHash: string;
  currency: string;
  amount: number;
  status: 'PENDING' | 'COMPLETED' | 'REJECTED';
  gateway: string;
  createdAt: string;
  approvedAt?: string;
}

export interface WithdrawalRecord {
  id: string;
  userId: string;
  walletAddress: string;
  currency: string;
  amount: number;
  fee: number;
  status: 'PENDING' | 'COMPLETED' | 'REJECTED';
  rejectionReason?: string;
  createdAt: string;
  processedAt?: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  isRead: boolean;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  userId?: string;
  action: string;
  ipAddress: string;
  userAgent: string;
  details: string;
  createdAt: string;
}

export interface SupportTicketRecord {
  id: string;
  userId: string;
  ticketNumber: string;
  subject: string;
  category: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  messages: Array<{
    id: string;
    sender: 'USER' | 'SUPPORT';
    senderName: string;
    message: string;
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface SettingRecord {
  id: string;
  key: string;
  value: string;
  description?: string;
  isPublic: boolean;
}

export interface SavedRecipientRecord {
  id: string;
  userId: string;
  label: string;
  address: string;
  network: string;
  createdAt: string;
}

class DatabaseStore {
  users: UserRecord[] = [];
  wallets: WalletRecord[] = [];
  transactions: TransactionRecord[] = [];
  tokens: TokenRecord[] = [];
  deposits: DepositRecord[] = [];
  withdrawals: WithdrawalRecord[] = [];
  notifications: NotificationRecord[] = [];
  auditLogs: AuditLogRecord[] = [];
  supportTickets: SupportTicketRecord[] = [];
  settings: SettingRecord[] = [];
  savedRecipients: SavedRecipientRecord[] = [];
  contractState = {
    name: 'ZeikronCoin',
    symbol: 'ZKC',
    decimals: 18,
    totalSupply: 100000000,
    maxSupply: 1000000000,
    paused: false,
    ownerAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
  };

  private isConnectedToSupabase = false;

  constructor() {
    this.initSeedData();
    this.initPrismaSync();
  }

  private initSeedData() {
    this.tokens = DEFAULT_TOKENS.map((t, idx) => ({
      id: `tok_${idx + 1}`,
      ...t,
    }));

    this.settings = DEFAULT_SETTINGS.map((s, idx) => ({
      id: `set_${idx + 1}`,
      ...s,
    }));

    const adminId = 'usr_admin_1';
    const customerId = 'usr_customer_1';

    this.users.push({
      id: adminId,
      email: 'admin@zeikron.com',
      passwordHash: '$2a$10$wN9QeK1e0.A0T/R4w8Uqve/4VqO7k9W5V9H1H8O/Z3V/R9E3qK7Wy',
      fullName: 'Zeikron Administrator',
      role: 'ADMIN',
      isVerified: true,
      twoFactorEnabled: false,
      referralCode: 'ZEIKRON_ADMIN',
      status: 'ACTIVE',
      kycStatus: 'VERIFIED',
      kycLevel: 3,
      kycDocumentType: 'PASSPORT',
      kycDocumentNumber: 'ADM-998811',
      kycVerifiedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    this.users.push({
      id: customerId,
      email: 'demo@zeikron.com',
      passwordHash: '$2a$10$wN9QeK1e0.A0T/R4w8Uqve/4VqO7k9W5V9H1H8O/Z3V/R9E3qK7Wy',
      fullName: 'Alexander Vance',
      role: 'CUSTOMER',
      isVerified: true,
      twoFactorEnabled: false,
      referralCode: 'ZKC_ALEX99',
      status: 'ACTIVE',
      kycStatus: 'VERIFIED',
      kycLevel: 2,
      kycDocumentType: 'PASSPORT',
      kycDocumentNumber: 'P748392019',
      idFrontUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=400&q=80',
      selfieUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      kycSubmittedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      kycVerifiedAt: new Date(Date.now() - 86400000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    this.wallets.push({
      id: 'wal_admin_1',
      userId: adminId,
      address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      chain: 'Ethereum',
      network: 'Sepolia',
      zkcBalance: 500000,
      ethBalance: 25.5,
      usdtBalance: 150000,
      btcBalance: 2.1,
      isPrimary: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    this.wallets.push({
      id: 'wal_customer_1',
      userId: customerId,
      address: '0x3F88a916B6109e43C12a865b40449D0eE5B4228c',
      chain: 'Ethereum',
      network: 'Sepolia',
      zkcBalance: 4250.5,
      ethBalance: 1.45,
      usdtBalance: 3200.0,
      btcBalance: 0.12,
      isPrimary: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    this.transactions.push({
      id: 'tx_101',
      userId: customerId,
      walletId: 'wal_customer_1',
      type: 'DEPOSIT',
      txHash: '0x8f23a9b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9',
      currency: 'ZKC',
      amount: 2500,
      fee: 0,
      status: 'COMPLETED',
      toAddress: '0x3F88a916B6109e43C12a865b40449D0eE5B4228c',
      metadata: 'Initial Genesis Allocation Purchase',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    });

    this.transactions.push({
      id: 'tx_102',
      userId: customerId,
      walletId: 'wal_customer_1',
      type: 'STAKING_REWARD',
      txHash: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b',
      currency: 'ZKC',
      amount: 150.5,
      fee: 0,
      status: 'COMPLETED',
      toAddress: '0x3F88a916B6109e43C12a865b40449D0eE5B4228c',
      metadata: 'Weekly Yield Distribution 14.5% APY',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    });

    this.withdrawals.push({
      id: 'wd_201',
      userId: customerId,
      walletAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
      currency: 'ZKC',
      amount: 500,
      fee: 1.5,
      status: 'PENDING',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    });

    this.deposits.push({
      id: 'dep_301',
      userId: customerId,
      txHash: '0xee123456789abcdef0123456789abcdef0123456789abcdef0123456789abc',
      currency: 'ETH',
      amount: 0.5,
      status: 'PENDING',
      gateway: 'METAMASK',
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    });

    this.notifications.push({
      id: 'notif_1',
      userId: customerId,
      title: 'Welcome to ZeikronCoin',
      message: 'Your account has been successfully created and verified. Start trading ZKC today!',
      type: 'SUCCESS',
      isRead: false,
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    });

    this.supportTickets.push({
      id: 'st_501',
      userId: customerId,
      ticketNumber: 'TICK-9842',
      subject: 'Staking Reward Calculation Question',
      category: 'STAKING',
      priority: 'MEDIUM',
      status: 'OPEN',
      messages: [
        {
          id: 'msg_1',
          sender: 'USER',
          senderName: 'Alexander Vance',
          message: 'Hello, could you clarify if staking yield compounds automatically daily or weekly?',
          createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
        },
      ],
      createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    });

    this.savedRecipients.push({
      id: 'rec_1',
      userId: customerId,
      label: 'MetaMask Vault',
      address: '0x9e9AD257eF2F3c5fA36E75E31a6b7f2e7b7F31CE',
      network: 'Sepolia',
      createdAt: new Date().toISOString(),
    });
    this.savedRecipients.push({
      id: 'rec_2',
      userId: customerId,
      label: 'Trust Wallet Cold Storage',
      address: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
      network: 'Ethereum Mainnet',
      createdAt: new Date().toISOString(),
    });

    this.auditLogs.push({
      id: 'log_1',
      userId: adminId,
      action: 'SYSTEM_BOOT',
      ipAddress: '127.0.0.1',
      userAgent: 'ZeikronCoin Node Engine v1.0',
      details: 'System initialized with Supabase PostgreSQL Prisma configuration',
      createdAt: new Date().toISOString(),
    });
  }

  private async initPrismaSync() {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl || dbUrl.includes('[YOUR-PASSWORD]')) {
      console.log('ℹ️ Prisma: Supabase PostgreSQL password placeholder detected in DATABASE_URL. Running in hybrid/in-memory mode.');
      return;
    }

    try {
      await prisma.$connect();
      this.isConnectedToSupabase = true;
      console.log('✅ Prisma: Connected to Supabase PostgreSQL database.');

      // Check if DB is initialized, otherwise seed initial data into Supabase
      const userCount = await prisma.user.count();
      if (userCount === 0) {
        console.log('🌱 Prisma: Seeding initial ZeikronCoin data into Supabase PostgreSQL...');
        for (const u of this.users) {
          await prisma.user.create({
            data: {
              id: u.id,
              email: u.email,
              passwordHash: u.passwordHash,
              fullName: u.fullName,
              role: u.role,
              isVerified: u.isVerified,
              twoFactorEnabled: u.twoFactorEnabled,
              referralCode: u.referralCode,
              status: u.status,
              createdAt: new Date(u.createdAt),
              updatedAt: new Date(u.updatedAt),
            },
          });
        }

        for (const w of this.wallets) {
          await prisma.wallet.create({
            data: {
              id: w.id,
              userId: w.userId,
              address: w.address,
              chain: w.chain,
              network: w.network,
              zkcBalance: w.zkcBalance,
              ethBalance: w.ethBalance,
              usdtBalance: w.usdtBalance,
              btcBalance: w.btcBalance,
              isPrimary: w.isPrimary,
              createdAt: new Date(w.createdAt),
              updatedAt: new Date(w.updatedAt),
            },
          });
        }

        for (const t of this.tokens) {
          await prisma.token.create({
            data: {
              id: t.id,
              symbol: t.symbol,
              name: t.name,
              contractAddress: t.contractAddress,
              decimals: t.decimals,
              priceUsd: t.priceUsd,
              change24h: t.change24h,
              marketCapUsd: t.marketCapUsd,
              volume24h: t.volume24h,
              isNative: t.isNative,
              logoUrl: t.logoUrl,
            },
          });
        }

        for (const s of this.settings) {
          await prisma.systemSetting.create({
            data: {
              id: s.id,
              key: s.key,
              value: s.value,
              description: s.description,
              isPublic: s.isPublic,
            },
          });
        }
        console.log('🌱 Prisma: Initial seed complete in Supabase PostgreSQL.');
      } else {
        // Hydrate in-memory cache from Supabase
        const dbUsers = await prisma.user.findMany();
        if (dbUsers.length > 0) {
          this.users = dbUsers.map((u) => ({
            id: u.id,
            email: u.email,
            passwordHash: u.passwordHash,
            fullName: u.fullName,
            role: u.role as any,
            isVerified: u.isVerified,
            twoFactorEnabled: u.twoFactorEnabled,
            twoFactorSecret: u.twoFactorSecret || undefined,
            avatarUrl: u.avatarUrl || undefined,
            referralCode: u.referralCode,
            referredBy: u.referredBy || undefined,
            status: u.status as any,
            createdAt: u.createdAt.toISOString(),
            updatedAt: u.updatedAt.toISOString(),
          }));
        }

        const dbWallets = await prisma.wallet.findMany();
        if (dbWallets.length > 0) {
          this.wallets = dbWallets.map((w) => ({
            id: w.id,
            userId: w.userId,
            address: w.address,
            chain: w.chain,
            network: w.network,
            zkcBalance: w.zkcBalance,
            ethBalance: w.ethBalance,
            usdtBalance: w.usdtBalance,
            btcBalance: w.btcBalance,
            isPrimary: w.isPrimary,
            createdAt: w.createdAt.toISOString(),
            updatedAt: w.updatedAt.toISOString(),
          }));
        }
      }
    } catch (err) {
      console.warn('⚠️ Prisma connection check warning:', (err as Error).message);
    }
  }

  // Method to check if Supabase is active
  isSupabaseActive(): boolean {
    return this.isConnectedToSupabase;
  }
}

export const db = new DatabaseStore();
