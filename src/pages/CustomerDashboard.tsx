import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import {
  Wallet,
  ArrowDownLeft,
  Send,
  ArrowLeftRight,
  ShoppingCart,
  Copy,
  Check,
  QrCode,
  X
} from 'lucide-react';

interface CustomerDashboardProps {
  onNavigate?: (tab: string) => void;
}

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { wallet, connectedAddress, isConnected } = useWallet();
  const [copied, setCopied] = useState(false);
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);

  const displayAddress = isConnected && connectedAddress ? connectedAddress : (wallet?.address || '0x0000000000000000000000000000000000000000');

  const handleCopy = () => {
    navigator.clipboard.writeText(displayAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-[#181A20] border border-[#2B2F36] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-full bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
            <Wallet className="w-7 h-7 text-cyan-400" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white">Customer Dashboard</h1>
            <p className="text-sm text-[#848E9C]">
              Welcome back, {user?.fullName || 'User'}
            </p>
          </div>
        </div>
      </div>

      {/* Portfolio Balance Area */}
      <div className="p-10 rounded-2xl bg-[#181A20] border border-[#2B2F36] shadow-xl flex flex-col items-center justify-center space-y-10">
        <div className="text-center space-y-3">
          <p className="text-sm font-bold text-[#848E9C] uppercase tracking-wider">Total Portfolio Balance</p>
          <h2 className="text-6xl font-bold text-white font-mono tracking-tight">$0.00</h2>
        </div>
        
        <div className="flex flex-wrap items-center justify-center gap-6">
          <button
            onClick={() => onNavigate && onNavigate('tokens')}
            className="flex flex-col items-center justify-center w-28 h-28 rounded-2xl bg-[#0B0E11] border border-[#2B2F36] hover:border-cyan-500/50 hover:bg-[#2B2F36]/50 transition-all space-y-3 group"
          >
            <div className="w-12 h-12 rounded-full bg-cyan-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ShoppingCart className="w-6 h-6 text-cyan-400" />
            </div>
            <span className="text-sm font-bold text-white uppercase tracking-wider">Buy</span>
          </button>
          
          <button
            onClick={() => onNavigate && onNavigate('send-eth')}
            className="flex flex-col items-center justify-center w-28 h-28 rounded-2xl bg-[#0B0E11] border border-[#2B2F36] hover:border-cyan-500/50 hover:bg-[#2B2F36]/50 transition-all space-y-3 group"
          >
            <div className="w-12 h-12 rounded-full bg-cyan-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Send className="w-6 h-6 text-cyan-400" />
            </div>
            <span className="text-sm font-bold text-white uppercase tracking-wider">Send</span>
          </button>

          <button
            onClick={() => setIsReceiveModalOpen(true)}
            className="flex flex-col items-center justify-center w-28 h-28 rounded-2xl bg-[#0B0E11] border border-[#2B2F36] hover:border-emerald-500/50 hover:bg-[#2B2F36]/50 transition-all space-y-3 group"
          >
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ArrowDownLeft className="w-6 h-6 text-emerald-400" />
            </div>
            <span className="text-sm font-bold text-white uppercase tracking-wider">Receive</span>
          </button>

          <button
            onClick={() => onNavigate && onNavigate('dashboard')}
            className="flex flex-col items-center justify-center w-28 h-28 rounded-2xl bg-[#0B0E11] border border-[#2B2F36] hover:border-amber-500/50 hover:bg-[#2B2F36]/50 transition-all space-y-3 group"
          >
            <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ArrowLeftRight className="w-6 h-6 text-amber-400" />
            </div>
            <span className="text-sm font-bold text-white uppercase tracking-wider">Swap</span>
          </button>
        </div>
      </div>

      {/* Receive Modal */}
      {isReceiveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl p-6 max-w-sm w-full space-y-6 relative">
            <button 
              onClick={() => setIsReceiveModalOpen(false)} 
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-white">Receive Crypto</h3>
              <p className="text-xs text-[#848E9C]">Send only supported tokens on Ethereum or Sepolia network to this address.</p>
            </div>
            <div className="bg-white p-4 rounded-xl flex items-center justify-center">
              <QrCode className="w-48 h-48 text-black" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">Your Wallet Address</label>
              <div className="flex items-center space-x-2 bg-[#0B0E11] border border-[#2B2F36] p-3 rounded-xl">
                <span className="flex-1 text-sm font-mono text-white truncate">{displayAddress}</span>
                <button 
                  onClick={handleCopy}
                  className="p-2 bg-[#2B2F36] hover:bg-[#343942] rounded-lg text-white transition-colors shrink-0"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
