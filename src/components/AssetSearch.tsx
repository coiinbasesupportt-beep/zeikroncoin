import React, { useState, useEffect } from 'react';
import { Search, X, TrendingUp, TrendingDown, ExternalLink, Send, ArrowRightLeft, Sparkles, Filter } from 'lucide-react';

interface Asset {
  symbol: string;
  name: string;
  priceUsd: number;
  change24h: number;
  volume24h: string;
  marketCap: string;
  address?: string;
  category: 'TOKEN' | 'LAYER1' | 'DEFI' | 'MEME' | 'NFT';
  iconUrl?: string;
}

const ALL_ASSETS: Asset[] = [
  {
    symbol: 'ZKC',
    name: 'ZeikronCoin',
    priceUsd: 2.45,
    change24h: 12.8,
    volume24h: '$14.2M',
    marketCap: '$245.0M',
    address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    category: 'TOKEN',
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    priceUsd: 3450.8,
    change24h: 3.42,
    volume24h: '$18.4B',
    marketCap: '$415.2B',
    address: '0x0000000000000000000000000000000000000000',
    category: 'LAYER1',
  },
  {
    symbol: 'BTC',
    name: 'Bitcoin (Wrapped)',
    priceUsd: 67200.5,
    change24h: 1.85,
    volume24h: '$32.1B',
    marketCap: '$1.32T',
    address: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    category: 'LAYER1',
  },
  {
    symbol: 'USDT',
    name: 'Tether USD',
    priceUsd: 1.0,
    change24h: 0.01,
    volume24h: '$45.0B',
    marketCap: '$112.5B',
    address: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    category: 'DEFI',
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    priceUsd: 185.3,
    change24h: 8.45,
    volume24h: '$4.2B',
    marketCap: '$86.4B',
    category: 'LAYER1',
  },
  {
    symbol: 'BNB',
    name: 'BNB Chain',
    priceUsd: 580.2,
    change24h: -1.12,
    volume24h: '$1.1B',
    marketCap: '$84.5B',
    category: 'LAYER1',
  },
  {
    symbol: 'LINK',
    name: 'Chainlink',
    priceUsd: 16.75,
    change24h: 5.6,
    volume24h: '$480M',
    marketCap: '$9.8B',
    address: '0x514910771AF9Ca656af840dff83E8264EcF986CA',
    category: 'DEFI',
  },
  {
    symbol: 'AVAX',
    name: 'Avalanche',
    priceUsd: 28.4,
    change24h: 4.15,
    volume24h: '$320M',
    marketCap: '$11.2B',
    category: 'LAYER1',
  },
  {
    symbol: 'UNI',
    name: 'Uniswap Protocol',
    priceUsd: 8.95,
    change24h: 6.2,
    volume24h: '$210M',
    marketCap: '$5.3B',
    address: '0x1f9840a35d5a35ab4559e63a129037c631e5008e',
    category: 'DEFI',
  },
  {
    symbol: 'AAVE',
    name: 'Aave Protocol',
    priceUsd: 112.5,
    change24h: 9.3,
    volume24h: '$180M',
    marketCap: '$1.6B',
    category: 'DEFI',
  },
  {
    symbol: 'PEPE',
    name: 'Pepe Token',
    priceUsd: 0.0000118,
    change24h: 18.5,
    volume24h: '$950M',
    marketCap: '$4.9B',
    category: 'MEME',
  },
  {
    symbol: 'PUNK',
    name: 'CryptoPunks Vault NFT',
    priceUsd: 48.5, // floor ETH
    change24h: 2.1,
    volume24h: '$1.2M',
    marketCap: '$485M',
    category: 'NFT',
  },
];

interface AssetSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAsset?: (asset: Asset, action: 'trade' | 'send' | 'explorer') => void;
}

export const AssetSearchModal: React.FC<AssetSearchProps> = ({ isOpen, onClose, onSelectAsset }) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  const filteredAssets = ALL_ASSETS.filter((asset) => {
    const matchesQuery =
      asset.symbol.toLowerCase().includes(query.toLowerCase()) ||
      asset.name.toLowerCase().includes(query.toLowerCase()) ||
      (asset.address && asset.address.toLowerCase().includes(query.toLowerCase()));

    const matchesCategory = selectedCategory === 'ALL' || asset.category === selectedCategory;

    return matchesQuery && matchesCategory;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden font-sans">
        {/* Search Header Input */}
        <div className="p-4 border-b border-[#2B2F36] flex items-center space-x-3 bg-[#0B0E11]">
          <Search className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search token, symbol, contract address (e.g. ZKC, ETH, 0x71C...)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-white placeholder-[#848E9C] focus:outline-none text-sm font-mono"
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-[#848E9C] hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="px-2.5 py-1 rounded-lg bg-[#2B2F36] text-xs text-[#848E9C] hover:text-white font-mono"
          >
            ESC
          </button>
        </div>

        {/* Category Pills Filter */}
        <div className="px-4 py-2.5 border-b border-[#2B2F36] flex items-center space-x-2 overflow-x-auto text-xs scrollbar-none bg-[#181A20]">
          <span className="text-[#848E9C] flex items-center mr-1">
            <Filter className="w-3.5 h-3.5 mr-1" />
            Filter:
          </span>
          {['ALL', 'TOKEN', 'LAYER1', 'DEFI', 'MEME', 'NFT'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full font-semibold transition-all uppercase text-[11px] ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-black font-bold'
                  : 'bg-[#2B2F36]/60 text-[#848E9C] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Assets List */}
        <div className="max-h-96 overflow-y-auto divide-y divide-[#2B2F36]/60">
          {filteredAssets.length === 0 ? (
            <div className="p-8 text-center text-[#848E9C]">
              <Search className="w-8 h-8 mx-auto mb-2 text-[#2B2F36]" />
              <p className="text-sm font-semibold">No assets found matching "{query}"</p>
              <p className="text-xs mt-1">Try searching for ZKC, ETH, BTC, or contract addresses.</p>
            </div>
          ) : (
            filteredAssets.map((asset) => {
              const isPositive = asset.change24h >= 0;
              return (
                <div
                  key={asset.symbol}
                  className="p-3.5 hover:bg-[#2B2F36]/40 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center font-bold text-cyan-400 text-sm">
                      {asset.symbol.substring(0, 3)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-white text-sm">{asset.symbol}</span>
                        <span className="text-xs text-[#848E9C]">{asset.name}</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#2B2F36] text-[10px] font-mono text-[#848E9C]">
                          {asset.category}
                        </span>
                      </div>
                      {asset.address && (
                        <span className="text-[11px] font-mono text-[#848E9C] block truncate max-w-xs">
                          {asset.address.substring(0, 10)}...{asset.address.substring(34)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Price & Actions */}
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="font-bold font-mono text-white text-sm">
                        ${asset.priceUsd < 0.01 ? asset.priceUsd.toFixed(6) : asset.priceUsd.toLocaleString()}
                      </div>
                      <div
                        className={`text-xs font-mono font-medium flex items-center justify-end ${
                          isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }`}
                      >
                        {isPositive ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                        {isPositive ? '+' : ''}
                        {asset.change24h}%
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-1 opacity-90 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => {
                          if (onSelectAsset) onSelectAsset(asset, 'trade');
                          onClose();
                        }}
                        className="px-2.5 py-1 rounded bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500 hover:text-black font-bold text-xs uppercase tracking-wider transition-colors flex items-center space-x-1"
                        title="Trade Asset"
                      >
                        <ArrowRightLeft className="w-3 h-3" />
                        <span>Trade</span>
                      </button>
                      <button
                        onClick={() => {
                          if (onSelectAsset) onSelectAsset(asset, 'send');
                          onClose();
                        }}
                        className="p-1.5 rounded bg-[#2B2F36] text-[#848E9C] hover:text-white transition-colors"
                        title="Send Asset"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#0B0E11] border-t border-[#2B2F36] flex items-center justify-between text-xs text-[#848E9C]">
          <span className="flex items-center">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 mr-1.5" />
            Zeikron Universal Indexer
          </span>
          <span className="font-mono">Press ESC to close</span>
        </div>
      </div>
    </div>
  );
};
