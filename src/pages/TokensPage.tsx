import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { Toast } from '../components/Toast';
import {
  Coins,
  Search,
  Plus,
  Star,
  TrendingUp,
  TrendingDown,
  ArrowUpDown,
  ExternalLink,
  Copy,
  Check,
  Send,
  Layers,
  Sparkles,
  ShieldCheck,
  Info,
  X,
  Filter,
  DollarSign,
  Activity,
  Code2,
} from 'lucide-react';

export interface TokenItem {
  id: string;
  name: string;
  symbol: string;
  priceUsd: number;
  change24h: number;
  volume24h: number;
  marketCapUsd: number;
  contractAddress: string;
  category: 'Layer 1' | 'DeFi' | 'Stablecoin' | 'Meme' | 'AI' | 'Custom';
  iconColor: string;
  isVerified: boolean;
  isFavorite?: boolean;
}

const INITIAL_TOKENS: TokenItem[] = [
  {
    id: 'zkc',
    name: 'ZeikronCoin',
    symbol: 'ZKC',
    priceUsd: 2.45,
    change24h: 12.8,
    volume24h: 18500000,
    marketCapUsd: 245000000,
    contractAddress: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
    category: 'Layer 1',
    iconColor: '#06b6d4',
    isVerified: true,
  },
  {
    id: 'eth',
    name: 'Ethereum',
    symbol: 'ETH',
    priceUsd: 3450.2,
    change24h: 3.4,
    volume24h: 14200000000,
    marketCapUsd: 415000000000,
    contractAddress: '0x0000000000000000000000000000000000000000',
    category: 'Layer 1',
    iconColor: '#818cf8',
    isVerified: true,
  },
  {
    id: 'usdt',
    name: 'Tether USD',
    symbol: 'USDT',
    priceUsd: 1.0,
    change24h: 0.01,
    volume24h: 48000000000,
    marketCapUsd: 112000000000,
    contractAddress: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    category: 'Stablecoin',
    iconColor: '#10b981',
    isVerified: true,
  },
  {
    id: 'btc',
    name: 'Wrapped Bitcoin',
    symbol: 'WBTC',
    priceUsd: 68250.0,
    change24h: -1.2,
    volume24h: 890000000,
    marketCapUsd: 11800000000,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    category: 'Layer 1',
    iconColor: '#f59e0b',
    isVerified: true,
  },
  {
    id: 'sol',
    name: 'Solana (Wrapped)',
    symbol: 'SOL',
    priceUsd: 148.5,
    change24h: 8.9,
    volume24h: 3200000000,
    marketCapUsd: 68000000000,
    contractAddress: '0xD31a59c85aE9D8edEFA29Ba6744559251d82470C',
    category: 'Layer 1',
    iconColor: '#a855f7',
    isVerified: true,
  },
  {
    id: 'link',
    name: 'Chainlink',
    symbol: 'LINK',
    priceUsd: 16.8,
    change24h: 5.2,
    volume24h: 420000000,
    marketCapUsd: 9800000000,
    contractAddress: '0x514910771AF9Ca656af840dff83E8264EcF986CA',
    category: 'DeFi',
    iconColor: '#3b82f6',
    isVerified: true,
  },
  {
    id: 'uni',
    name: 'Uniswap',
    symbol: 'UNI',
    priceUsd: 8.45,
    change24h: -0.8,
    volume24h: 210000000,
    marketCapUsd: 5100000000,
    contractAddress: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
    category: 'DeFi',
    iconColor: '#ec4899',
    isVerified: true,
  },
  {
    id: 'zkai',
    name: 'Zeikron AI Oracle',
    symbol: 'ZKAI',
    priceUsd: 0.85,
    change24h: 24.6,
    volume24h: 8400000,
    marketCapUsd: 42000000,
    contractAddress: '0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7',
    category: 'AI',
    iconColor: '#06b6d4',
    isVerified: true,
  },
];

export const TokensPage: React.FC<{ onNavigateToSendEth?: () => void }> = ({ onNavigateToSendEth }) => {
  const { user } = useAuth();
  const { walletAddress } = useWallet();

  const [tokens, setTokens] = useState<TokenItem[]>(INITIAL_TOKENS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);

  // Import Token Modal State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importContract, setImportContract] = useState('');
  const [importSymbol, setImportSymbol] = useState('');
  const [importName, setImportName] = useState('');
  const [importDecimals, setImportDecimals] = useState(18);

  // Create Custom ERC-20 Token Modal
  const [isDeployModalOpen, setIsDeployModalOpen] = useState(false);
  const [newTokenName, setNewTokenName] = useState('');
  const [newTokenSymbol, setNewTokenSymbol] = useState('');
  const [newTokenSupply, setNewTokenSupply] = useState('1000000');
  const [isDeploying, setIsDeploying] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  // Toggle favorite
  const toggleFavorite = (id: string) => {
    setTokens((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isFavorite: !t.isFavorite } : t))
    );
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAddress(text);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  // Handle Import Custom Token
  const handleImportToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importContract.trim() || !importSymbol.trim()) return;

    const newToken: TokenItem = {
      id: `custom_${Date.now()}`,
      name: importName.trim() || importSymbol.trim(),
      symbol: importSymbol.trim().toUpperCase(),
      priceUsd: 1.0,
      change24h: 0.0,
      volume24h: 50000,
      marketCapUsd: 1000000,
      contractAddress: importContract.trim(),
      category: 'Custom',
      iconColor: '#06b6d4',
      isVerified: false,
    };

    setTokens([newToken, ...tokens]);
    setIsImportModalOpen(false);
    setImportContract('');
    setImportSymbol('');
    setImportName('');
    setToastType('success');
    setToastMessage(`Imported ${newToken.symbol} custom ERC-20 token!`);
  };

  // Handle Deploy ERC-20 Token on Sepolia
  const handleDeployToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTokenName.trim() || !newTokenSymbol.trim()) return;

    setIsDeploying(true);
    setTimeout(() => {
      const deployedContract = `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
      const deployed: TokenItem = {
        id: `dep_${Date.now()}`,
        name: newTokenName.trim(),
        symbol: newTokenSymbol.trim().toUpperCase(),
        priceUsd: 0.1,
        change24h: 100.0,
        volume24h: 120000,
        marketCapUsd: parseFloat(newTokenSupply) * 0.1,
        contractAddress: deployedContract,
        category: 'Custom',
        iconColor: '#38bdf8',
        isVerified: true,
      };

      setTokens([deployed, ...tokens]);
      setIsDeploying(false);
      setIsDeployModalOpen(false);
      setNewTokenName('');
      setNewTokenSymbol('');
      setToastType('success');
      setToastMessage(`Deployed ERC-20 Smart Contract for ${deployed.symbol} at ${deployedContract.slice(0, 10)}...`);
    }, 2000);
  };

  const filteredTokens = tokens.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.contractAddress.toLowerCase().includes(searchQuery.toLowerCase());

    if (selectedCategory === 'FAVORITES') return matchesSearch && t.isFavorite;
    if (selectedCategory === 'ALL') return matchesSearch;
    return matchesSearch && t.category.toUpperCase() === selectedCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans">
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage(null)} />
      )}

      {/* Header & Page Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#181A20] via-[#1E232A] to-[#181A20] p-6 rounded-2xl border border-[#2B2F36] shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center">
              <Coins className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-extrabold text-white uppercase tracking-wider font-mono">
              Zeikron Token Explorer & Assets
            </h1>
          </div>
          <p className="text-xs text-[#848E9C]">
            Explore verified ERC-20 tokens, import custom smart contracts, deploy new assets on Sepolia.
          </p>
        </div>

        {/* Top Action Buttons */}
        <div className="flex items-center space-x-3 font-mono">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#2B2F36] text-white hover:bg-[#343942] border border-slate-600/40 text-xs font-bold transition-all flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4 text-cyan-400" />
            <span>Import Token</span>
          </button>

          <button
            onClick={() => setIsDeployModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-extrabold text-xs uppercase tracking-wider hover:opacity-90 transition-all shadow-lg shadow-cyan-500/20 flex items-center space-x-1.5"
          >
            <Code2 className="w-4 h-4 fill-black" />
            <span>Deploy Token Studio</span>
          </button>
        </div>
      </div>

      {/* Search & Category Tabs */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#848E9C] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search name, symbol or contract 0x..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#181A20] border border-[#2B2F36] text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        {/* Category Filters */}
        <div className="flex items-center space-x-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs">
          {['ALL', 'FAVORITES', 'LAYER 1', 'DEFI', 'STABLECOIN', 'AI', 'CUSTOM'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-black shadow-md'
                  : 'bg-[#181A20] text-[#848E9C] hover:text-white border border-[#2B2F36]'
              }`}
            >
              {cat === 'FAVORITES' ? '★ Favorites' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Token Directory Table */}
      <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl overflow-hidden font-mono">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0B0E11] text-[11px] text-[#848E9C] uppercase border-b border-[#2B2F36]">
                <th className="py-3.5 px-4 font-bold text-center w-10">★</th>
                <th className="py-3.5 px-4 font-bold">Asset Token</th>
                <th className="py-3.5 px-4 font-bold text-right">Price (USD)</th>
                <th className="py-3.5 px-4 font-bold text-right">24h Change</th>
                <th className="py-3.5 px-4 font-bold text-right">24h Volume</th>
                <th className="py-3.5 px-4 font-bold text-right">Market Cap</th>
                <th className="py-3.5 px-4 font-bold">Contract Address</th>
                <th className="py-3.5 px-4 font-bold text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B2F36] text-xs">
              {filteredTokens.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#848E9C]">
                    No tokens found matching search criteria.
                  </td>
                </tr>
              ) : (
                filteredTokens.map((token) => (
                  <tr key={token.id} className="hover:bg-[#1E232A]/80 transition-colors group">
                    {/* Favorite Star */}
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => toggleFavorite(token.id)}
                        className={`hover:scale-125 transition-transform ${
                          token.isFavorite ? 'text-amber-400' : 'text-[#848E9C] hover:text-amber-400'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${token.isFavorite ? 'fill-amber-400' : ''}`} />
                      </button>
                    </td>

                    {/* Token Name & Icon */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-8 h-8 rounded-xl flex items-center justify-center font-extrabold text-xs text-white border border-white/10 shrink-0"
                          style={{ backgroundColor: token.iconColor }}
                        >
                          {token.symbol.slice(0, 3)}
                        </div>
                        <div>
                          <div className="font-bold text-white flex items-center space-x-1.5">
                            <span>{token.name}</span>
                            {token.isVerified && (
                              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" title="Verified Smart Contract" />
                            )}
                          </div>
                          <div className="text-[11px] text-[#848E9C] flex items-center space-x-2">
                            <span>{token.symbol}</span>
                            <span className="px-1.5 py-0.2 rounded text-[9px] bg-[#2B2F36] text-[#848E9C]">
                              {token.category}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Price USD */}
                    <td className="py-3.5 px-4 text-right font-bold text-white">
                      ${token.priceUsd < 1 ? token.priceUsd.toFixed(4) : token.priceUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>

                    {/* 24h Change */}
                    <td className="py-3.5 px-4 text-right">
                      <span
                        className={`inline-flex items-center space-x-0.5 font-bold ${
                          token.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }`}
                      >
                        {token.change24h >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        <span>{token.change24h >= 0 ? `+${token.change24h}%` : `${token.change24h}%`}</span>
                      </span>
                    </td>

                    {/* 24h Volume */}
                    <td className="py-3.5 px-4 text-right text-[#848E9C]">
                      ${(token.volume24h / 1000000).toFixed(1)}M
                    </td>

                    {/* Market Cap */}
                    <td className="py-3.5 px-4 text-right text-[#848E9C]">
                      ${(token.marketCapUsd / 1000000).toFixed(1)}M
                    </td>

                    {/* Contract Address */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2 text-[11px] text-[#848E9C]">
                        <span className="font-mono">
                          {token.contractAddress.startsWith('0x0000')
                            ? 'Native Chain'
                            : `${token.contractAddress.slice(0, 6)}...${token.contractAddress.slice(-4)}`}
                        </span>
                        {!token.contractAddress.startsWith('0x0000') && (
                          <button
                            onClick={() => copyToClipboard(token.contractAddress)}
                            className="p-1 hover:text-white transition-colors"
                            title="Copy Contract Address"
                          >
                            {copiedAddress === token.contractAddress ? (
                              <Check className="w-3 h-3 text-[#0ECB81]" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Quick Action Button */}
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => {
                          if (onNavigateToSendEth) onNavigateToSendEth();
                        }}
                        className="px-3 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 text-[11px] font-bold transition-all flex items-center space-x-1 mx-auto"
                      >
                        <Send className="w-3 h-3" />
                        <span>Send</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* IMPORT CUSTOM TOKEN MODAL */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in font-mono">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl p-6 max-w-md w-full space-y-4 relative">
            <button
              onClick={() => setIsImportModalOpen(false)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center">
                <Plus className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Import Custom ERC-20 Token
              </h3>
            </div>

            <form onSubmit={handleImportToken} className="space-y-3 pt-2 text-xs">
              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  Contract Address (0x...)
                </label>
                <input
                  type="text"
                  required
                  placeholder="0x742d35Cc6634C053292..."
                  value={importContract}
                  onChange={(e) => setImportContract(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  Token Symbol
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MYTOKEN"
                  value={importSymbol}
                  onChange={(e) => setImportSymbol(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500 uppercase"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  Token Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. My Custom Ecosystem Token"
                  value={importName}
                  onChange={(e) => setImportName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-cyan-500 text-black font-extrabold uppercase tracking-wider hover:bg-cyan-400 transition-colors"
              >
                Confirm & Import Token
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DEPLOY TOKEN STUDIO MODAL */}
      {isDeployModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in font-mono">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl p-6 max-w-md w-full space-y-4 relative">
            <button
              onClick={() => setIsDeployModalOpen(false)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center">
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Deploy Custom ERC-20 Smart Contract
                </h3>
                <p className="text-[11px] text-[#848E9C]">Deploy directly to Ethereum Sepolia Testnet</p>
              </div>
            </div>

            <form onSubmit={handleDeployToken} className="space-y-3 pt-2 text-xs">
              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  Token Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Zeikron Cyber Utility"
                  value={newTokenName}
                  onChange={(e) => setNewTokenName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  Token Ticker Symbol
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ZCUT"
                  value={newTokenSymbol}
                  onChange={(e) => setNewTokenSymbol(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500 uppercase"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  Initial Total Supply
                </label>
                <input
                  type="number"
                  required
                  min="1000"
                  placeholder="1000000"
                  value={newTokenSupply}
                  onChange={(e) => setNewTokenSupply(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                type="submit"
                disabled={isDeploying}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-extrabold uppercase tracking-wider hover:opacity-90 disabled:opacity-40 transition-all flex items-center justify-center space-x-2"
              >
                {isDeploying ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Compiling & Deploying Bytecode...</span>
                  </>
                ) : (
                  <span>Deploy ERC-20 to Sepolia</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
