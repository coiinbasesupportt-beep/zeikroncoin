import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import {
  SUPPORTED_NETWORKS,
  DEFAULT_CHAIN_ID,
  NetworkConfig,
  getNetworkConfig,
  getExplorerTxUrl,
} from '../config/networks';

export type WalletProviderName = 'MetaMask' | 'Coinbase Wallet' | 'Trust Wallet' | 'Rabby' | 'Injected EVM' | null;

export interface Web3TxRecord {
  txHash: string;
  sender: string;
  recipient: string;
  amount: number;
  symbol: string;
  networkName: string;
  chainId: number;
  timestamp: string;
  blockNumber?: number;
  explorerUrl: string;
  status: 'CONFIRMED' | 'PENDING' | 'FAILED';
}

export interface WalletContextType {
  isConnected: boolean;
  connectedAddress: string | null;
  activeProvider: WalletProviderName;
  isConnecting: boolean;
  chainId: number | null;
  networkConfig: NetworkConfig;
  networkName: string;
  nativeBalance: number | null;
  ethBalance: number | null; // Alias for nativeBalance
  formattedBalance: string | null;
  nativeSymbol: string;
  isTestnet: boolean;
  isSepolia: boolean;
  error: string | null;
  hasInjectedWallet: boolean;
  txHistory: Web3TxRecord[];
  connectWallet: (providerName?: WalletProviderName) => Promise<boolean>;
  disconnectWallet: () => void;
  switchNetwork: (targetChainId: number) => Promise<boolean>;
  switchNetworkToSepolia: () => Promise<boolean>; // Backward-compatible alias
  refreshBalance: () => Promise<number | null>;
  sendTransactionOnChain: (
    toAddress: string,
    amount: number,
    expectedChainId?: number
  ) => Promise<{
    txHash: string;
    blockNumber?: number;
    explorerUrl: string;
    networkName: string;
    symbol: string;
    timestamp: string;
  }>;
  clearError: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

declare global {
  interface Window {
    ethereum?: any;
    coinbaseWalletExtension?: any;
    trustwallet?: any;
    rabby?: any;
  }
}

export const WalletConnectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);
  const [activeProvider, setActiveProvider] = useState<WalletProviderName>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [chainId, setChainId] = useState<number | null>(null);
  const [nativeBalance, setNativeBalance] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasInjectedWallet, setHasInjectedWallet] = useState<boolean>(false);
  const [txHistory, setTxHistory] = useState<Web3TxRecord[]>([]);

  // Load stored tx history
  useEffect(() => {
    try {
      const saved = localStorage.getItem('zeikron_web3_tx_history');
      if (saved) {
        setTxHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to parse web3 tx history:', e);
    }
  }, []);

  const saveTxRecord = (record: Web3TxRecord) => {
    setTxHistory((prev) => {
      const updated = [record, ...prev];
      localStorage.setItem('zeikron_web3_tx_history', JSON.stringify(updated.slice(0, 50)));
      return updated;
    });
  };

  // Helper to detect window provider object
  const getEthereumProvider = useCallback((providerName?: WalletProviderName) => {
    if (typeof window === 'undefined') return null;

    if (providerName === 'Coinbase Wallet' && window.coinbaseWalletExtension) {
      return window.coinbaseWalletExtension;
    }
    if (providerName === 'Trust Wallet' && window.trustwallet) {
      return window.trustwallet;
    }
    if (providerName === 'Rabby' && window.rabby) {
      return window.rabby;
    }

    if (window.ethereum) {
      if (window.ethereum.providers && Array.isArray(window.ethereum.providers)) {
        if (providerName === 'MetaMask') {
          const mm = window.ethereum.providers.find((p: any) => p.isMetaMask);
          if (mm) return mm;
        }
        if (providerName === 'Coinbase Wallet') {
          const cb = window.ethereum.providers.find((p: any) => p.isCoinbaseWallet);
          if (cb) return cb;
        }
      }
      return window.ethereum;
    }

    return null;
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      setHasInjectedWallet(true);
    }
  }, []);

  const clearError = () => setError(null);

  const networkConfig = getNetworkConfig(chainId);
  const networkName = networkConfig.name;
  const nativeSymbol = networkConfig.symbol;
  const isTestnet = networkConfig.isTestnet;
  const isSepolia = chainId === 11155111;

  const formattedBalance = nativeBalance !== null ? `${nativeBalance.toFixed(4)} ${nativeSymbol}` : null;

  // Refresh Balance directly from connected wallet or network RPC provider
  const refreshBalance = useCallback(async (): Promise<number | null> => {
    if (!connectedAddress) {
      setNativeBalance(null);
      return null;
    }

    const ethProvider = getEthereumProvider(activeProvider);

    try {
      let balanceBigInt: bigint;

      if (ethProvider) {
        const browserProvider = new ethers.BrowserProvider(ethProvider);
        balanceBigInt = await browserProvider.getBalance(connectedAddress);
      } else if (networkConfig.rpcUrls.length > 0) {
        // Fallback to direct RPC provider
        const rpcProvider = new ethers.JsonRpcProvider(networkConfig.rpcUrls[0]);
        balanceBigInt = await rpcProvider.getBalance(connectedAddress);
      } else {
        return null;
      }

      const balanceEthStr = ethers.formatEther(balanceBigInt);
      const balanceNum = parseFloat(balanceEthStr);
      setNativeBalance(balanceNum);
      return balanceNum;
    } catch (err) {
      console.error('Failed to fetch real-time native balance:', err);
      return null;
    }
  }, [connectedAddress, activeProvider, networkConfig, getEthereumProvider]);

  // Trigger balance update whenever address or chainId changes
  useEffect(() => {
    if (isConnected && connectedAddress) {
      refreshBalance();
    }
  }, [isConnected, connectedAddress, chainId, refreshBalance]);

  // Switch Network in connected wallet
  const switchNetwork = async (targetChainId: number): Promise<boolean> => {
    setError(null);
    const targetConfig = SUPPORTED_NETWORKS[targetChainId];
    if (!targetConfig) {
      setError(`Unsupported network chain ID: ${targetChainId}`);
      return false;
    }

    const ethProvider = getEthereumProvider(activeProvider);
    if (!ethProvider) {
      // If wallet not injected, just update local selected chain ID for previewing RPC balances
      setChainId(targetChainId);
      return true;
    }

    try {
      await ethProvider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: targetConfig.hexChainId }],
      });
      setChainId(targetChainId);
      await refreshBalance();
      return true;
    } catch (switchError: any) {
      // Code 4902 means chain has not been added to wallet
      if (switchError.code === 4902 || switchError.message?.includes('unrecognized') || switchError.message?.includes('unknown')) {
        try {
          await ethProvider.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: targetConfig.hexChainId,
                chainName: targetConfig.name,
                nativeCurrency: {
                  name: targetConfig.currencyName,
                  symbol: targetConfig.symbol,
                  decimals: targetConfig.decimals,
                },
                rpcUrls: targetConfig.rpcUrls,
                blockExplorerUrls: [targetConfig.explorerUrl],
              },
            ],
          });
          setChainId(targetChainId);
          await refreshBalance();
          return true;
        } catch (addError: any) {
          console.error(`Failed to add network ${targetConfig.name}:`, addError);
          setError(`Failed to add ${targetConfig.name} to wallet.`);
          return false;
        }
      } else if (switchError.code === 4001) {
        setError('Network switch request was rejected in your wallet.');
        return false;
      } else {
        console.error('Network switch error:', switchError);
        setError(`Could not switch to ${targetConfig.name}.`);
        return false;
      }
    }
  };

  const switchNetworkToSepolia = () => switchNetwork(11155111);

  // Connect EVM Wallet
  const connectWallet = async (providerName: WalletProviderName = 'MetaMask'): Promise<boolean> => {
    setIsConnecting(true);
    setError(null);

    const ethProvider = getEthereumProvider(providerName);

    if (!ethProvider) {
      const msg = `No EVM wallet detected for ${providerName || 'Injected Wallet'}. Please install MetaMask, Coinbase Wallet, Trust Wallet, or Rabby browser extension.`;
      setError(msg);
      setIsConnecting(false);
      return false;
    }

    try {
      const browserProvider = new ethers.BrowserProvider(ethProvider);

      // Request account authorization without asking for private keys
      const accounts: string[] = await ethProvider.request({ method: 'eth_requestAccounts' });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts authorized by user.');
      }

      const address = ethers.getAddress(accounts[0]); // Normalize checksum
      const network = await browserProvider.getNetwork();
      const currentChainId = Number(network.chainId);

      setConnectedAddress(address);
      setActiveProvider(providerName || 'Injected EVM');
      setChainId(currentChainId);
      setIsConnected(true);

      // Fetch initial balance
      const balanceBigInt = await browserProvider.getBalance(address);
      const balanceNum = parseFloat(ethers.formatEther(balanceBigInt));
      setNativeBalance(balanceNum);

      localStorage.setItem('zeikron_web3_connected', 'true');
      localStorage.setItem('zeikron_web3_provider', providerName || 'Injected EVM');

      setIsConnecting(false);
      return true;
    } catch (err: any) {
      console.error('Web3 connection error:', err);
      let errMsg = 'Failed to connect wallet.';
      if (err.code === 4001 || err.message?.includes('user rejected')) {
        errMsg = 'Connection rejected in wallet. Please approve the connection request.';
      } else if (err.message) {
        errMsg = err.message;
      }
      setError(errMsg);
      setIsConnecting(false);
      return false;
    }
  };

  // Send real transaction on-chain via connected wallet
  const sendTransactionOnChain = async (
    toAddress: string,
    amount: number,
    expectedChainId?: number
  ): Promise<{
    txHash: string;
    blockNumber?: number;
    explorerUrl: string;
    networkName: string;
    symbol: string;
    timestamp: string;
  }> => {
    if (!isConnected || !connectedAddress) {
      throw new Error('Wallet is not connected. Please connect your Web3 wallet first.');
    }

    // Address validation
    if (!ethers.isAddress(toAddress)) {
      throw new Error('Invalid EVM destination address. Please verify the recipient address.');
    }

    const ethProvider = getEthereumProvider(activeProvider);
    if (!ethProvider) {
      throw new Error('EVM Wallet provider is not available.');
    }

    const browserProvider = new ethers.BrowserProvider(ethProvider);
    const network = await browserProvider.getNetwork();
    const currentChainId = Number(network.chainId);

    // Verify chain match if expectedChainId provided
    if (expectedChainId && currentChainId !== expectedChainId) {
      const targetConfig = getNetworkConfig(expectedChainId);
      const switched = await switchNetwork(expectedChainId);
      if (!switched) {
        throw new Error(
          `Network mismatch! Please switch your wallet to ${targetConfig.name} (Chain ID: ${expectedChainId}) before sending.`
        );
      }
    }

    const activeConfig = getNetworkConfig(currentChainId);
    const signer = await browserProvider.getSigner();

    // Verify native balance on current network
    const currentBal = await browserProvider.getBalance(connectedAddress);
    const requiredWei = ethers.parseEther(amount.toString());

    if (currentBal < requiredWei) {
      const avail = parseFloat(ethers.formatEther(currentBal)).toFixed(4);
      throw new Error(
        `Insufficient ${activeConfig.symbol} balance on ${activeConfig.name}. Available: ${avail} ${activeConfig.symbol}. Required: ${amount} ${activeConfig.symbol} + gas fees.`
      );
    }

    try {
      // Trigger wallet transaction approval request
      const tx = await signer.sendTransaction({
        to: ethers.getAddress(toAddress),
        value: requiredWei,
      });

      // Wait for 1 block confirmation
      const receipt = await tx.wait(1);

      const txHash = tx.hash;
      const blockNumber = receipt?.blockNumber;
      const explorerUrl = getExplorerTxUrl(currentChainId, txHash);
      const timestamp = new Date().toISOString();

      // Record on-chain transaction history
      const txRecord: Web3TxRecord = {
        txHash,
        sender: connectedAddress,
        recipient: ethers.getAddress(toAddress),
        amount,
        symbol: activeConfig.symbol,
        networkName: activeConfig.name,
        chainId: currentChainId,
        timestamp,
        blockNumber: blockNumber || undefined,
        explorerUrl,
        status: 'CONFIRMED',
      };
      saveTxRecord(txRecord);

      await refreshBalance();

      return {
        txHash,
        blockNumber,
        explorerUrl,
        networkName: activeConfig.name,
        symbol: activeConfig.symbol,
        timestamp,
      };
    } catch (err: any) {
      console.error('On-chain transaction error:', err);
      if (err.code === 4001 || err.message?.includes('user rejected') || err.message?.includes('rejected')) {
        throw new Error('Transaction signing was rejected in your wallet.');
      }
      throw new Error(err.reason || err.message || 'Transaction failed on-chain.');
    }
  };

  // Disconnect
  const disconnectWallet = () => {
    setIsConnected(false);
    setConnectedAddress(null);
    setActiveProvider(null);
    setChainId(null);
    setNativeBalance(null);
    setError(null);
    localStorage.removeItem('zeikron_web3_connected');
    localStorage.removeItem('zeikron_web3_provider');
  };

  // Listen to provider events (account change, chain change, disconnect)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.ethereum) return;

    const ethProvider = window.ethereum;

    const handleAccountsChanged = (accounts: string[]) => {
      if (!accounts || accounts.length === 0) {
        disconnectWallet();
      } else {
        setConnectedAddress(ethers.getAddress(accounts[0]));
        refreshBalance();
      }
    };

    const handleChainChanged = (hexChainId: string) => {
      const cId = parseInt(hexChainId, 16);
      setChainId(cId);
      refreshBalance();
    };

    const handleDisconnect = () => {
      disconnectWallet();
    };

    try {
      ethProvider.on('accountsChanged', handleAccountsChanged);
      ethProvider.on('chainChanged', handleChainChanged);
      ethProvider.on('disconnect', handleDisconnect);
    } catch (e) {
      // Ignore if method not supported
    }

    return () => {
      try {
        if (ethProvider.removeListener) {
          ethProvider.removeListener('accountsChanged', handleAccountsChanged);
          ethProvider.removeListener('chainChanged', handleChainChanged);
          ethProvider.removeListener('disconnect', handleDisconnect);
        }
      } catch (e) {}
    };
  }, [refreshBalance]);

  // Auto-reconnect if previously connected
  useEffect(() => {
    const wasConnected = localStorage.getItem('zeikron_web3_connected');
    const savedProvider = localStorage.getItem('zeikron_web3_provider') as WalletProviderName;

    if (wasConnected === 'true' && window.ethereum) {
      connectWallet(savedProvider || 'MetaMask').catch(() => {});
    }
  }, []);

  return (
    <WalletContext.Provider
      value={{
        isConnected,
        connectedAddress,
        activeProvider,
        isConnecting,
        chainId,
        networkConfig,
        networkName,
        nativeBalance,
        ethBalance: nativeBalance,
        formattedBalance,
        nativeSymbol,
        isTestnet,
        isSepolia,
        error,
        hasInjectedWallet,
        txHistory,
        connectWallet,
        disconnectWallet,
        switchNetwork,
        switchNetworkToSepolia,
        refreshBalance,
        sendTransactionOnChain,
        clearError,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used within WalletConnectProvider');
  return context;
};
