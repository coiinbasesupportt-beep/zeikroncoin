import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Toast } from '../components/Toast';
import {
  AppWindow,
  Search,
  ExternalLink,
  Plus,
  Play,
  Sparkles,
  Layers,
  ShieldCheck,
  Zap,
  Flame,
  X,
  Code,
  ArrowRight,
  HardDrive,
  Repeat,
  Scale,
  Vote,
  Database,
} from 'lucide-react';

export interface DappItem {
  id: string;
  name: string;
  category: 'DeFi' | 'DEX' | 'Staking' | 'Bridges' | 'Governance' | 'Storage' | 'AI';
  description: string;
  icon: string;
  iconBg: string;
  users24h: number;
  tvlUsd: number;
  isVerified: boolean;
  isFeatured?: boolean;
  actionLabel: string;
}

const DAPPS_LIST: DappItem[] = [
  {
    id: 'dapp_1',
    name: 'Zeikron AMM Swap v3',
    category: 'DEX',
    description: 'Concentrated liquidity decentralized exchange with ultra-low slippage for ZKC pairs.',
    icon: 'Repeat',
    iconBg: '#06b6d4',
    users24h: 14200,
    tvlUsd: 48500000,
    isVerified: true,
    isFeatured: true,
    actionLabel: 'Launch Swap Router',
  },
  {
    id: 'dapp_2',
    name: 'ZKC High-Yield Staking Vaults',
    category: 'Staking',
    description: 'Stake ZKC to earn up to 24.5% APY and receive governance voting rights.',
    icon: 'Flame',
    iconBg: '#f59e0b',
    users24h: 28400,
    tvlUsd: 112000000,
    isVerified: true,
    isFeatured: true,
    actionLabel: 'Open Staking Vaults',
  },
  {
    id: 'dapp_3',
    name: 'Zeikron Cross-Chain Sepolia Bridge',
    category: 'Bridges',
    description: 'Trustless token and ETH bridge between Ethereum Sepolia and Zeikron Layer 1.',
    icon: 'Layers',
    iconBg: '#818cf8',
    users24h: 8900,
    tvlUsd: 28000000,
    isVerified: true,
    isFeatured: true,
    actionLabel: 'Launch Bridge Portal',
  },
  {
    id: 'dapp_4',
    name: 'Zeikron Decentralized Drive Storage',
    category: 'Storage',
    description: 'Encrypted Web3 cloud storage backup backed by Google Drive and IPFS pins.',
    icon: 'HardDrive',
    iconBg: '#3b82f6',
    users24h: 5200,
    tvlUsd: 8500000,
    isVerified: true,
    isFeatured: false,
    actionLabel: 'Access Web3 Drive',
  },
  {
    id: 'dapp_5',
    name: 'Zeikron DAO Governance Portal',
    category: 'Governance',
    description: 'Vote on Improvement Proposals (ZIPs), parameter changes, and treasury grants.',
    icon: 'Vote',
    iconBg: '#a855f7',
    users24h: 3100,
    tvlUsd: 65000000,
    isVerified: true,
    isFeatured: false,
    actionLabel: 'View DAO Proposals',
  },
  {
    id: 'dapp_6',
    name: 'Zeikron AI Oracle Predictor',
    category: 'AI',
    description: 'On-chain AI model prediction market powered by Gemini 2.5 Flash and ZKC Oracles.',
    icon: 'Sparkles',
    iconBg: '#10b981',
    users24h: 12400,
    tvlUsd: 14200000,
    isVerified: true,
    isFeatured: false,
    actionLabel: 'Run AI Predictor',
  },
];

export const DappsPage: React.FC<{ onNavigateTab?: (tab: string) => void }> = ({ onNavigateTab }) => {
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Active dApp Runner Modal
  const [activeDapp, setActiveDapp] = useState<DappItem | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  // Submit dApp form state
  const [submitName, setSubmitName] = useState('');
  const [submitCategory, setSubmitCategory] = useState<string>('DeFi');
  const [submitDesc, setSubmitDesc] = useState('');

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const handleLaunchDapp = (dapp: DappItem) => {
    if (dapp.id === 'dapp_4' && onNavigateTab) {
      onNavigateTab('drive');
      return;
    }
    setActiveDapp(dapp);
  };

  const handleSubmitDapp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitModalOpen(false);
    setToastType('success');
    setToastMessage(`Submitted ${submitName} for Zeikron Ecosystem review!`);
    setSubmitName('');
    setSubmitDesc('');
  };

  const filteredDapps = DAPPS_LIST.filter((dapp) => {
    const matchesSearch =
      dapp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dapp.description.toLowerCase().includes(searchQuery.toLowerCase());

    if (selectedCategory === 'ALL') return matchesSearch;
    return matchesSearch && dapp.category.toUpperCase() === selectedCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans">
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage(null)} />
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#181A20] via-[#1E232A] to-[#181A20] p-6 rounded-2xl border border-[#2B2F36] shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center">
              <AppWindow className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-extrabold text-white uppercase tracking-wider font-mono">
              Zeikron dApp Ecosystem Store
            </h1>
          </div>
          <p className="text-xs text-[#848E9C]">
            Explore verified decentralized applications integrated into the Zeikron Web3 network.
          </p>
        </div>

        <button
          onClick={() => setIsSubmitModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#2B2F36] hover:bg-[#343942] border border-slate-600/40 text-white font-extrabold text-xs uppercase tracking-wider transition-all flex items-center space-x-2 font-mono shrink-0"
        >
          <Plus className="w-4 h-4 text-cyan-400" />
          <span>Submit Your dApp</span>
        </button>
      </div>

      {/* Search & Category Tabs */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#848E9C] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search dApp name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#181A20] border border-[#2B2F36] text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        <div className="flex items-center space-x-1 overflow-x-auto w-full sm:w-auto text-xs pb-1 sm:pb-0">
          {['ALL', 'DEX', 'STAKING', 'BRIDGES', 'STORAGE', 'GOVERNANCE', 'AI'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-black shadow-md'
                  : 'bg-[#181A20] text-[#848E9C] hover:text-white border border-[#2B2F36]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* dApps Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-mono">
        {filteredDapps.map((dapp) => (
          <div
            key={dapp.id}
            className="p-5 rounded-2xl bg-[#181A20] border border-[#2B2F36] hover:border-cyan-500/50 transition-all shadow-xl space-y-4 flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white border border-white/10 shrink-0"
                    style={{ backgroundColor: dapp.iconBg }}
                  >
                    <Zap className="w-5 h-5 fill-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center space-x-1.5">
                      <span>{dapp.name}</span>
                      {dapp.isVerified && (
                        <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" title="Verified dApp" />
                      )}
                    </h3>
                    <span className="px-2 py-0.2 rounded text-[10px] bg-[#0B0E11] text-[#848E9C] border border-[#2B2F36]">
                      {dapp.category}
                    </span>
                  </div>
                </div>

                {dapp.isFeatured && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    FEATURED
                  </span>
                )}
              </div>

              <p className="text-xs text-[#848E9C] leading-relaxed line-clamp-2">
                {dapp.description}
              </p>
            </div>

            {/* Metrics & Launch Button */}
            <div className="space-y-3 border-t border-[#2B2F36] pt-3">
              <div className="flex justify-between text-[11px] text-[#848E9C]">
                <span>24h Active Users: <strong className="text-white">{dapp.users24h.toLocaleString()}</strong></span>
                <span>TVL: <strong className="text-cyan-400">${(dapp.tvlUsd / 1000000).toFixed(1)}M</strong></span>
              </div>

              <button
                onClick={() => handleLaunchDapp(dapp)}
                className="w-full py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500 hover:text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-2"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{dapp.actionLabel}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* DAPP RUNNER SANDBOX MODAL */}
      {activeDapp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in font-mono">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl p-6 max-w-lg w-full space-y-5 text-center relative">
            <button
              onClick={() => setActiveDapp(null)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center mx-auto">
              <AppWindow className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                {activeDapp.name} Connected
              </h3>
              <p className="text-xs text-[#848E9C]">
                Web3 Sandbox Provider initialized via Zeikron Provider Gateway.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-left text-xs space-y-2">
              <div className="flex justify-between text-[#848E9C]">
                <span>Status:</span>
                <strong className="text-[#0ECB81]">Connected to Sepolia Network</strong>
              </div>
              <div className="flex justify-between text-[#848E9C]">
                <span>Category:</span>
                <strong className="text-white">{activeDapp.category}</strong>
              </div>
              <div className="flex justify-between text-[#848E9C]">
                <span>Smart Contract Router:</span>
                <strong className="text-cyan-400">0x742d...f44e</strong>
              </div>
            </div>

            <button
              onClick={() => {
                setActiveDapp(null);
                setToastType('success');
                setToastMessage(`Execution session completed on ${activeDapp.name}!`);
              }}
              className="w-full py-2.5 rounded-xl bg-cyan-500 text-black font-extrabold uppercase tracking-wider hover:bg-cyan-400 transition-colors"
            >
              Interact & Execute dApp Transaction
            </button>
          </div>
        </div>
      )}

      {/* SUBMIT DAPP MODAL */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in font-mono">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl p-6 max-w-md w-full space-y-4 relative">
            <button
              onClick={() => setIsSubmitModalOpen(false)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center">
                <Code className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Submit Web3 dApp to Ecosystem
              </h3>
            </div>

            <form onSubmit={handleSubmitDapp} className="space-y-3 pt-2 text-xs">
              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  dApp Application Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Zeikron Yield Aggregator"
                  value={submitName}
                  onChange={(e) => setSubmitName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  dApp Category
                </label>
                <select
                  value={submitCategory}
                  onChange={(e) => setSubmitCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="DeFi">DeFi</option>
                  <option value="DEX">DEX</option>
                  <option value="Staking">Staking</option>
                  <option value="Bridges">Bridges</option>
                  <option value="AI">AI Tools</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Explain what your dApp does and how it integrates with ZKC..."
                  value={submitDesc}
                  onChange={(e) => setSubmitDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-cyan-500 text-black font-extrabold uppercase tracking-wider hover:bg-cyan-400 transition-colors"
              >
                Submit Application for Audit
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
