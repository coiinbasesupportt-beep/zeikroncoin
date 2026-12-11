import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useWallet } from '../context/WalletContext';
import { NetworkSelector } from './NetworkSelector';
import { NotificationCenter } from './NotificationCenter';
import { CustomerSupportWidget } from './CustomerSupportWidget';
import { PriceTooltip } from './PriceTooltip';
import { AssetSearchModal } from './AssetSearch';
import { Toast } from './Toast';
import {
  Coins,
  Sun,
  Moon,
  Wallet as WalletIcon,
  User,
  Shield,
  LogOut,
  Bell,
  Menu,
  X,
  ChevronDown,
  TrendingUp,
  Send,
  HardDrive,
  Headphones,
  Search,
  Code,
  ShieldCheck,
  Activity,
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenAuth }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const {
    isConnected,
    connectedAddress,
    connectWallet,
    disconnectWallet,
    isConnecting,
    isSepolia,
    networkName,
    switchNetworkToSepolia,
    formattedBalance,
    error,
    clearError,
  } = useWallet();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isNotifCenterOpen, setIsNotifCenterOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isAssetSearchOpen, setIsAssetSearchOpen] = useState(false);
  const [navToast, setNavToast] = useState<{ msg: string; type: 'success' | 'warning' | 'info' | 'error' } | null>(null);
  const [zkcPrice, setZkcPrice] = useState<number>(2.45);
  const [zkcChange, setZkcChange] = useState<number>(12.8);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsAssetSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    fetch('/api/tokens/zkc-stats')
      .then((res) => res.json())
      .then((data) => {
        if (data.priceUsd) setZkcPrice(data.priceUsd);
        if (data.change24h) setZkcChange(data.change24h);
      })
      .catch(() => {});
  }, []);

  const handleWalletSelect = async (provider: any) => {
    clearError();
    const success = await connectWallet(provider);
    if (success) {
      setIsWalletModalOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#181A20] border-b border-[#2B2F36] text-[#EAECEF] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo & Live Ticker */}
        <div className="flex items-center space-x-6">
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center space-x-3 group focus:outline-none"
          >
            <img
              src="/src/assets/images/zeikron_logo_1786318513707.jpg"
              alt="ZeikronCoin Logo"
              className="w-8 h-8 rounded-lg object-cover border border-cyan-500/40 shadow-md shadow-cyan-500/20 group-hover:scale-105 transition-transform"
              referrerPolicy="no-referrer"
            />
            <div className="text-left">
              <span className="text-lg font-bold text-white tracking-tight">
                ZeikronCoin
              </span>
              <span className="block text-[10px] font-mono text-[#848E9C] tracking-widest uppercase">
                ZKC ECOSYSTEM
              </span>
            </div>
          </button>

          {/* Live Price Badge with Tooltip */}
          <PriceTooltip priceUsd={zkcPrice} change24h={zkcChange}>
            <div className="hidden md:flex items-center space-x-2 px-3 py-1 rounded bg-[#2B2F36] border border-[#2B2F36] text-xs font-mono cursor-pointer hover:border-cyan-500/40 transition-colors">
              <span className="text-[#848E9C]">ZKC:</span>
              <span className="font-bold text-white">${zkcPrice.toFixed(2)}</span>
              <span
                className={`flex items-center font-medium ${
                  zkcChange >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                }`}
              >
                <TrendingUp className="w-3 h-3 mr-0.5" />
                +{zkcChange}%
              </span>
            </div>
          </PriceTooltip>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-1">
          <button
            onClick={() => setActiveTab('home')}
            className={`px-3 py-1.5 rounded text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'home'
                ? 'text-white bg-[#2B2F36]'
                : 'text-[#848E9C] hover:text-white hover:bg-[#2B2F36]/60'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => setActiveTab('tokens')}
            className={`px-3 py-1.5 rounded text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'tokens'
                ? 'text-cyan-400 bg-[#2B2F36]'
                : 'text-[#848E9C] hover:text-white hover:bg-[#2B2F36]/60'
            }`}
          >
            Tokens
          </button>
          <button
            onClick={() => setActiveTab('perpetuals')}
            className={`px-3 py-1.5 rounded text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'perpetuals'
                ? 'text-cyan-400 bg-[#2B2F36]'
                : 'text-[#848E9C] hover:text-white hover:bg-[#2B2F36]/60'
            }`}
          >
            Perpetuals
          </button>
          <button
            onClick={() => setActiveTab('nfts')}
            className={`px-3 py-1.5 rounded text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'nfts'
                ? 'text-cyan-400 bg-[#2B2F36]'
                : 'text-[#848E9C] hover:text-white hover:bg-[#2B2F36]/60'
            }`}
          >
            NFTs
          </button>
          <button
            onClick={() => setActiveTab('dapps')}
            className={`px-3 py-1.5 rounded text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'dapps'
                ? 'text-cyan-400 bg-[#2B2F36]'
                : 'text-[#848E9C] hover:text-white hover:bg-[#2B2F36]/60'
            }`}
          >
            dApps
          </button>
          <button
            onClick={() => setActiveTab('explorer')}
            className={`px-3 py-1.5 rounded text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'explorer'
                ? 'text-cyan-400 bg-[#2B2F36]'
                : 'text-[#848E9C] hover:text-white hover:bg-[#2B2F36]/60'
            }`}
          >
            Explorer
          </button>
          <button
            onClick={() => setActiveTab('api-docs')}
            className={`px-3 py-1.5 rounded text-xs font-semibold uppercase tracking-wider transition-colors flex items-center space-x-1 ${
              activeTab === 'api-docs'
                ? 'text-cyan-400 bg-[#2B2F36]'
                : 'text-[#848E9C] hover:text-white hover:bg-[#2B2F36]/60'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>API Docs</span>
          </button>
          <button
            onClick={() => setActiveTab('drive')}
            className={`px-3 py-1.5 rounded text-xs font-semibold uppercase tracking-wider transition-colors flex items-center space-x-1.5 ${
              activeTab === 'drive'
                ? 'text-cyan-400 bg-[#2B2F36]'
                : 'text-[#848E9C] hover:text-white hover:bg-[#2B2F36]/60'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
            <span>Drive</span>
          </button>
          {user && (
            <button
              onClick={() => setActiveTab('send-eth')}
              className={`px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors flex items-center space-x-1.5 ${
                activeTab === 'send-eth'
                  ? 'text-black bg-cyan-400'
                  : 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20'
              }`}
            >
              <Send className="w-3 h-3" />
              <span>Send ETH</span>
            </button>
          )}
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Asset Search Trigger Button */}
          <button
            onClick={() => setIsAssetSearchOpen(true)}
            className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg bg-[#2B2F36] border border-[#2B2F36] hover:border-cyan-500/40 text-[#848E9C] hover:text-white transition-all text-xs font-mono"
            title="Search tokens, assets, contracts (Cmd+K)"
          >
            <Search className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden xl:inline">Search Assets</span>
            <kbd className="hidden xl:inline-block px-1.5 py-0.5 rounded bg-[#0B0E11] text-[10px] text-[#848E9C]">⌘K</kbd>
          </button>
          {/* 24/7 Customer Support Button */}
          <button
            onClick={() => setIsSupportOpen(true)}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 hover:border-cyan-500/50 transition-all text-xs font-mono font-bold"
            title="Open 24/7 Customer Support & Help Desk"
          >
            <Headphones className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Support</span>
          </button>

          {/* Real-time Notification Bell Button */}
          <button
            onClick={() => setIsNotifCenterOpen(true)}
            className="p-2 rounded text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-colors relative"
            title="Open Price Targets & Real-time Notification Center"
          >
            <Bell className="w-4 h-4 text-cyan-400" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-400" />
          </button>

          {/* Theme Switcher Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-colors"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Web3 Wallet Connect & Network Status Selector */}
          <div className="flex items-center space-x-2">
            <NetworkSelector />

            {isConnected ? (
              <div className="relative">
                <button
                  onClick={() => disconnectWallet()}
                  className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#2B2F36] border border-cyan-500/40 text-cyan-400 hover:bg-[#343942] text-xs font-mono transition-colors"
                  title="Click to disconnect Web3 wallet"
                >
                  <div className="w-2 h-2 rounded-full bg-[#0ECB81] animate-pulse shrink-0" />
                  <span className="font-bold">{connectedAddress?.substring(0, 6)}...{connectedAddress?.substring(38)}</span>
                  {formattedBalance && (
                    <span className="hidden md:inline-block text-[11px] text-white/90 font-normal pl-1.5 border-l border-[#383E4B]">
                      {formattedBalance}
                    </span>
                  )}
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  clearError();
                  setIsWalletModalOpen(true);
                }}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#2B2F36] border border-[#383E4B] text-white hover:bg-[#343942] text-xs font-medium transition-all"
              >
                <WalletIcon className="w-4 h-4 text-cyan-400" />
                <span>Connect Wallet</span>
              </button>
            )}
          </div>

          {/* Auth Controls */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-2 p-1.5 rounded hover:bg-[#2B2F36] transition-colors focus:outline-none"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-600 flex items-center justify-center font-bold text-white text-xs">
                  {user.fullName.charAt(0)}
                </div>
                <span className="hidden md:block text-xs font-bold text-white">{user.fullName}</span>
                <ChevronDown className="w-4 h-4 text-[#848E9C]" />
              </button>

              {/* User Dropdown */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-2xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#2B2F36]">
                    <p className="text-xs font-semibold text-white">{user.fullName}</p>
                    <p className="text-[11px] text-[#848E9C] truncate">{user.email}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#2B2F36] text-cyan-400 border border-[#2B2F36]">
                      Role: {user.role}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setActiveTab('customer-dashboard');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-[#EAECEF] hover:bg-[#2B2F36] hover:text-white flex items-center space-x-2"
                  >
                    <WalletIcon className="w-4 h-4 text-cyan-400" />
                    <span>Customer Dashboard</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('dashboard');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-[#EAECEF] hover:bg-[#2B2F36] hover:text-white flex items-center space-x-2"
                  >
                    <Coins className="w-4 h-4 text-cyan-400" />
                    <span>Admin Dashboard</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('send-eth');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-cyan-400 font-bold hover:bg-[#2B2F36] flex items-center space-x-2"
                  >
                    <Send className="w-4 h-4 text-cyan-400" />
                    <span>Send ETH (Universal)</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('drive');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-[#EAECEF] hover:bg-[#2B2F36] hover:text-white flex items-center space-x-2"
                  >
                    <HardDrive className="w-4 h-4 text-cyan-400" />
                    <span>Google Drive Cloud Storage</span>
                  </button>

                  {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
                    <button
                      onClick={() => {
                        setActiveTab('admin');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-[#EAECEF] hover:bg-[#2B2F36] hover:text-white flex items-center space-x-2"
                    >
                      <Shield className="w-4 h-4 text-amber-400" />
                      <span>Admin Control Panel</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setActiveTab('settings');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-[#EAECEF] hover:bg-[#2B2F36] hover:text-white flex items-center space-x-2"
                  >
                    <User className="w-4 h-4 text-[#848E9C]" />
                    <span>Account Settings</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('audit-log');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-[#EAECEF] hover:bg-[#2B2F36] hover:text-white flex items-center space-x-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    <span>Security Audit Trail</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('system-status');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-[#EAECEF] hover:bg-[#2B2F36] hover:text-white flex items-center space-x-2"
                  >
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span>System Status</span>
                  </button>

                  <div className="border-t border-[#2B2F36] my-1" />

                  <button
                    onClick={() => {
                      logout();
                      setIsUserMenuOpen(false);
                      setActiveTab('home');
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-[#F6465D] hover:bg-[#F6465D]/10 flex items-center space-x-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-3.5 py-1.5 rounded text-xs font-semibold text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="px-4 py-1.5 rounded text-xs font-bold text-black bg-cyan-500 hover:bg-cyan-400 transition-all shadow-md shadow-cyan-500/10"
              >
                Get Started
              </button>
            </div>
          )}

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-slate-400 hover:text-white"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {isMobileMenuOpen && (
        <nav className="lg:hidden border-t border-[#2B2F36] bg-[#181A20] px-4 py-3 grid grid-cols-2 gap-2">
          {[
            ['Home', 'home'],
            ['Tokens', 'tokens'],
            ['Perpetuals', 'perpetuals'],
            ['NFTs', 'nfts'],
            ['dApps', 'dapps'],
            ['Explorer', 'explorer'],
            ['API Docs', 'api-docs'],
            ['Drive', 'drive'],
            ['About', 'about'],
            ['Pricing', 'pricing'],
            ['Contact', 'contact'],
            ['System Status', 'system-status'],
          ].map(([label, tab]) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setIsMobileMenuOpen(false);
              }}
              className={`text-left px-3 py-3 rounded-lg text-xs font-semibold uppercase tracking-wide transition-colors ${
                activeTab === tab
                  ? 'bg-[#2B2F36] text-cyan-400 border border-cyan-500/30'
                  : 'text-[#848E9C] bg-[#0B0E11] hover:text-white border border-[#2B2F36]'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      )}

      {/* Wallet Connect Modal */}
      {isWalletModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl p-6 max-w-sm w-full shadow-2xl relative space-y-4">
            <button
              onClick={() => setIsWalletModalOpen(false)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div>
              <h3 className="text-lg font-bold text-white mb-1">Connect Web3 EVM Wallet</h3>
              <p className="text-xs text-[#848E9C]">
                Connect your browser extension wallet to interact directly with Sepolia Testnet smart contracts. No private key or seed phrase required.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-[#F6465D]/10 border border-[#F6465D]/30 text-[#F6465D] text-xs font-mono">
                {error}
              </div>
            )}

            <div className="space-y-2.5">
              <button
                onClick={() => handleWalletSelect('MetaMask')}
                disabled={isConnecting}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-[#0B0E11] border border-[#2B2F36] hover:border-amber-500/50 hover:bg-[#2B2F36] transition-all text-white text-xs font-semibold disabled:opacity-50"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-lg">
                    🦊
                  </div>
                  <div className="text-left">
                    <span className="block font-bold">MetaMask</span>
                    <span className="text-[10px] text-[#848E9C]">Browser Extension</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold text-cyan-400">Sepolia Ready</span>
              </button>

              <button
                onClick={() => handleWalletSelect('Coinbase Wallet')}
                disabled={isConnecting}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-[#0B0E11] border border-[#2B2F36] hover:border-blue-500/50 hover:bg-[#2B2F36] transition-all text-white text-xs font-semibold disabled:opacity-50"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center font-bold text-blue-400 text-sm">
                    C
                  </div>
                  <div className="text-left">
                    <span className="block font-bold">Coinbase Wallet</span>
                    <span className="text-[10px] text-[#848E9C]">Self-Custody Wallet</span>
                  </div>
                </div>
              </button>

              <button
                onClick={() => handleWalletSelect('Trust Wallet')}
                disabled={isConnecting}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-[#0B0E11] border border-[#2B2F36] hover:border-cyan-500/50 hover:bg-[#2B2F36] transition-all text-white text-xs font-semibold disabled:opacity-50"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center text-lg">
                    🛡️
                  </div>
                  <div className="text-left">
                    <span className="block font-bold">Trust Wallet</span>
                    <span className="text-[10px] text-[#848E9C]">Multi-chain Wallet</span>
                  </div>
                </div>
              </button>

              <button
                onClick={() => handleWalletSelect('Rabby')}
                disabled={isConnecting}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-[#0B0E11] border border-[#2B2F36] hover:border-indigo-500/50 hover:bg-[#2B2F36] transition-all text-white text-xs font-semibold disabled:opacity-50"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-lg">
                    🐰
                  </div>
                  <div className="text-left">
                    <span className="block font-bold">Rabby Wallet</span>
                    <span className="text-[10px] text-[#848E9C]">DeFi Browser Extension</span>
                  </div>
                </div>
              </button>

              <button
                onClick={() => handleWalletSelect('Injected EVM')}
                disabled={isConnecting}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-[#0B0E11] border border-[#2B2F36] hover:border-emerald-500/50 hover:bg-[#2B2F36] transition-all text-white text-xs font-semibold disabled:opacity-50"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-lg">
                    ⚡
                  </div>
                  <div className="text-left">
                    <span className="block font-bold">Auto-detect Wallet</span>
                    <span className="text-[10px] text-[#848E9C]">Any window.ethereum provider</span>
                  </div>
                </div>
              </button>
            </div>

            {isConnecting && (
              <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs text-center font-mono animate-pulse">
                Requesting signature in wallet popup...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Global Asset Search Modal */}
      <AssetSearchModal
        isOpen={isAssetSearchOpen}
        onClose={() => setIsAssetSearchOpen(false)}
        onSelectAsset={(asset, action) => {
          if (action === 'trade') setActiveTab('tokens');
          if (action === 'send') setActiveTab('send-eth');
        }}
      />

      {/* Global Dedicated Notification Center Modal */}
      <NotificationCenter
        currentPrice={zkcPrice}
        symbol="ZKC"
        isOpen={isNotifCenterOpen}
        onClose={() => setIsNotifCenterOpen(false)}
        onToastTriggered={(msg, type) => {
          setNavToast({ msg, type });
        }}
      />

      {/* Customer Support Floating & Modal Widget */}
      <CustomerSupportWidget
        isOpenExternal={isSupportOpen}
        onCloseExternal={() => setIsSupportOpen(false)}
        onOpenAuth={onOpenAuth}
      />

      {/* Global Toast Popup from Notification Center */}
      {navToast && (
        <Toast
          title="Price Target Alert"
          message={navToast.msg}
          type={navToast.type}
          onClose={() => setNavToast(null)}
          duration={6000}
        />
      )}
    </header>
  );
};
