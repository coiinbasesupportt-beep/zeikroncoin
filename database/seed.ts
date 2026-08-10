/**
 * ZeikronCoin Database Seed Utility
 * Pre-populates the database with default Tokens, Admin accounts, System Settings, and Sample Data.
 */

export const DEFAULT_TOKENS = [
  {
    symbol: 'ZKC',
    name: 'ZeikronCoin',
    contractAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    decimals: 18,
    priceUsd: 2.45,
    change24h: 12.8,
    marketCapUsd: 245000000,
    volume24h: 18500000,
    isNative: true,
    logoUrl: 'https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?w=100&auto=format&fit=crop&q=80',
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    contractAddress: '0x0000000000000000000000000000000000000000',
    decimals: 18,
    priceUsd: 3450.20,
    change24h: 3.4,
    marketCapUsd: 415000000000,
    volume24h: 22000000000,
    isNative: false,
    logoUrl: 'https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?w=100&auto=format&fit=crop&q=80',
  },
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    contractAddress: '0x0000000000000000000000000000000000000000',
    decimals: 8,
    priceUsd: 68250.00,
    change24h: 1.8,
    marketCapUsd: 1340000000000,
    volume24h: 38000000000,
    isNative: false,
    logoUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=100&auto=format&fit=crop&q=80',
  },
  {
    symbol: 'USDT',
    name: 'Tether USD',
    contractAddress: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    decimals: 6,
    priceUsd: 1.00,
    change24h: 0.01,
    marketCapUsd: 112000000000,
    volume24h: 45000000000,
    isNative: false,
    logoUrl: 'https://images.unsplash.com/photo-1621416894569-0f39ed31d247?w=100&auto=format&fit=crop&q=80',
  },
];

export const DEFAULT_SETTINGS = [
  { key: 'SITE_NAME', value: 'ZeikronCoin Exchange', description: 'Public platform brand name', isPublic: true },
  { key: 'MIN_DEPOSIT_ZKC', value: '10', description: 'Minimum ZKC deposit threshold', isPublic: true },
  { key: 'MIN_WITHDRAWAL_ZKC', value: '25', description: 'Minimum ZKC withdrawal amount', isPublic: true },
  { key: 'WITHDRAWAL_FEE_ZKC', value: '1.5', description: 'Fixed withdrawal fee in ZKC', isPublic: true },
  { key: 'MAINTENANCE_MODE', value: 'false', description: 'Global system maintenance toggle', isPublic: true },
  { key: 'KYC_REQUIRED_FOR_WITHDRAWAL', value: 'false', description: 'Require identity verification before withdrawing', isPublic: true },
  { key: 'STAKING_APY_PERCENT', value: '14.5', description: 'Annual Staking Reward Yield for ZKC', isPublic: true },
];
