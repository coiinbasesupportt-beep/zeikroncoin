export interface NetworkConfig {
  chainId: number;
  hexChainId: string;
  name: string;
  shortName: string;
  symbol: string;
  currencyName: string;
  decimals: number;
  isTestnet: boolean;
  rpcUrls: string[];
  explorerUrl: string;
  badgeColor: string;
  badgeBg: string;
}

export const SUPPORTED_NETWORKS: Record<number, NetworkConfig> = {
  1: {
    chainId: 1,
    hexChainId: '0x1',
    name: 'Ethereum Mainnet',
    shortName: 'Ethereum',
    symbol: 'ETH',
    currencyName: 'Ether',
    decimals: 18,
    isTestnet: false,
    rpcUrls: ['https://eth.llamarpc.com', 'https://rpc.ankr.com/eth', 'https://ethereum-rpc.publicnode.com'],
    explorerUrl: 'https://etherscan.io',
    badgeColor: '#627EEA',
    badgeBg: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
  },
  56: {
    chainId: 56,
    hexChainId: '0x38',
    name: 'BNB Smart Chain',
    shortName: 'BNB Chain',
    symbol: 'BNB',
    currencyName: 'BNB',
    decimals: 18,
    isTestnet: false,
    rpcUrls: ['https://bsc-dataseed.binance.org/', 'https://rpc.ankr.com/bsc', 'https://binance.llamarpc.com'],
    explorerUrl: 'https://bscscan.com',
    badgeColor: '#F3BA2F',
    badgeBg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  },
  8453: {
    chainId: 8453,
    hexChainId: '0x2105',
    name: 'Base Mainnet',
    shortName: 'Base',
    symbol: 'ETH',
    currencyName: 'Base Ether',
    decimals: 18,
    isTestnet: false,
    rpcUrls: ['https://mainnet.base.org', 'https://base.llamarpc.com', 'https://developer-access-mainnet.ensuro.co/v1/base'],
    explorerUrl: 'https://basescan.org',
    badgeColor: '#0052FF',
    badgeBg: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400',
  },
  11155111: {
    chainId: 11155111,
    hexChainId: '0xaa36a7',
    name: 'Sepolia Testnet',
    shortName: 'Sepolia (TESTNET)',
    symbol: 'ETH',
    currencyName: 'Sepolia Ether',
    decimals: 18,
    isTestnet: true,
    rpcUrls: ['https://rpc.sepolia.org', 'https://ethereum-sepolia-rpc.publicnode.com'],
    explorerUrl: 'https://sepolia.etherscan.io',
    badgeColor: '#9061F9',
    badgeBg: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
  },
};

export const DEFAULT_CHAIN_ID = 1; // Default to Ethereum Mainnet

export const getNetworkConfig = (chainId: number | null): NetworkConfig => {
  if (chainId && SUPPORTED_NETWORKS[chainId]) {
    return SUPPORTED_NETWORKS[chainId];
  }
  // Return fallback default network config if unrecognized chain
  return {
    chainId: chainId || 0,
    hexChainId: chainId ? `0x${chainId.toString(16)}` : '0x0',
    name: chainId ? `EVM Chain ${chainId}` : 'Unknown EVM Network',
    shortName: chainId ? `Chain ${chainId}` : 'Unknown',
    symbol: 'ETH',
    currencyName: 'Native Asset',
    decimals: 18,
    isTestnet: false,
    rpcUrls: [],
    explorerUrl: 'https://etherscan.io',
    badgeColor: '#848E9C',
    badgeBg: 'bg-gray-500/10 border-gray-500/30 text-gray-400',
  };
};

export const getExplorerTxUrl = (chainId: number | null, txHash: string): string => {
  const config = getNetworkConfig(chainId);
  return `${config.explorerUrl}/tx/${txHash}`;
};

export const getExplorerAddressUrl = (chainId: number | null, address: string): string => {
  const config = getNetworkConfig(chainId);
  return `${config.explorerUrl}/address/${address}`;
};
