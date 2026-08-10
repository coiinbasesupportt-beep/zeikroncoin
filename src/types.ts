export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
  isVerified: boolean;
  twoFactorEnabled: boolean;
  referralCode: string;
  avatarUrl?: string;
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
}

export interface Wallet {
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
}

export interface Token {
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

export interface Transaction {
  id: string;
  userId: string;
  walletId?: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER_SEND' | 'TRANSFER_RECEIVE' | 'STAKING_REWARD' | 'SWAP';
  txHash?: string;
  currency: string;
  amount: number;
  fee: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'REJECTED' | 'FAILED';
  fromAddress?: string;
  toAddress?: string;
  metadata?: string;
  createdAt: string;
}

export interface Deposit {
  id: string;
  userId: string;
  txHash: string;
  currency: string;
  amount: number;
  status: 'PENDING' | 'COMPLETED' | 'REJECTED';
  gateway: string;
  createdAt: string;
}

export interface Withdrawal {
  id: string;
  userId: string;
  walletAddress: string;
  currency: string;
  amount: number;
  fee: number;
  status: 'PENDING' | 'COMPLETED' | 'REJECTED';
  rejectionReason?: string;
  createdAt: string;
  userEmail?: string;
  userFullName?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  isRead: boolean;
  createdAt: string;
}

export interface SupportTicket {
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

export interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  ipAddress: string;
  userAgent: string;
  details: string;
  createdAt: string;
}

export interface ContractState {
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: number;
  maxSupply: number;
  paused: boolean;
  ownerAddress: string;
}
