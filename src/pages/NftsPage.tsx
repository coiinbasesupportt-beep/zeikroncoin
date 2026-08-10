import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { Toast } from '../components/Toast';
import {
  Image,
  Plus,
  Sparkles,
  ShoppingBag,
  ExternalLink,
  ShieldCheck,
  Tag,
  Grid,
  Search,
  X,
  User,
  Heart,
  Eye,
  Zap,
} from 'lucide-react';

export interface NftItem {
  id: string;
  tokenId: number;
  name: string;
  collection: string;
  imageUrl: string;
  priceZkc: number;
  priceEth: number;
  owner: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  category: 'Avatars' | 'Passes' | 'Land' | 'Art';
  likesCount: number;
  isOwnedByMe?: boolean;
}

const INITIAL_NFTS: NftItem[] = [
  {
    id: 'nft_1',
    tokenId: 101,
    name: 'Zeikron Cyber Genesis #01',
    collection: 'Zeikron Cyber Avatars',
    imageUrl: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=600&q=80',
    priceZkc: 500,
    priceEth: 0.35,
    owner: '0x742d...f44e',
    rarity: 'Legendary',
    category: 'Avatars',
    likesCount: 142,
  },
  {
    id: 'nft_2',
    tokenId: 102,
    name: 'ZKC Validator Node Pass #42',
    collection: 'Zeikron Node Keys',
    imageUrl: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=600&q=80',
    priceZkc: 1200,
    priceEth: 0.85,
    owner: '0x8920...43e7',
    rarity: 'Epic',
    category: 'Passes',
    likesCount: 98,
  },
  {
    id: 'nft_3',
    tokenId: 103,
    name: 'Zeikron Metaverse Sector 7',
    collection: 'Zeikron Virtual Lands',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
    priceZkc: 2500,
    priceEth: 1.75,
    owner: '0x5149...86CA',
    rarity: 'Legendary',
    category: 'Land',
    likesCount: 230,
  },
  {
    id: 'nft_4',
    tokenId: 104,
    name: 'Quantum Neon Sphere #09',
    collection: 'Cyberpunk Generative Art',
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80',
    priceZkc: 350,
    priceEth: 0.25,
    owner: '0x1f98...F984',
    rarity: 'Rare',
    category: 'Art',
    likesCount: 67,
  },
];

export const NftsPage: React.FC = () => {
  const { user } = useAuth();
  const { walletAddress } = useWallet();

  const [nfts, setNfts] = useState<NftItem[]>(INITIAL_NFTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // NFT Buying Modal
  const [selectedNft, setSelectedNft] = useState<NftItem | null>(null);
  const [isBuyModalOpen, setIsBuyModalOpen] = useState(false);

  // Mint NFT Modal State
  const [isMintModalOpen, setIsMintModalOpen] = useState(false);
  const [mintName, setMintName] = useState('');
  const [mintCollection, setMintCollection] = useState('Zeikron Creator Series');
  const [mintCategory, setMintCategory] = useState<'Avatars' | 'Passes' | 'Land' | 'Art'>('Art');
  const [mintPriceZkc, setMintPriceZkc] = useState('250');
  const [mintImageUrl, setMintImageUrl] = useState('');
  const [isMinting, setIsMinting] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  // Handle Buy NFT
  const handleConfirmPurchase = () => {
    if (!selectedNft) return;

    setNfts((prev) =>
      prev.map((item) =>
        item.id === selectedNft.id
          ? { ...item, isOwnedByMe: true, owner: walletAddress || '0xUser...Wallet' }
          : item
      )
    );

    setIsBuyModalOpen(false);
    setToastType('success');
    setToastMessage(`Successfully purchased ${selectedNft.name} for ${selectedNft.priceZkc} ZKC!`);
    setSelectedNft(null);
  };

  // Handle Mint NFT
  const handleMintNft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mintName.trim()) return;

    setIsMinting(true);
    setTimeout(() => {
      const minted: NftItem = {
        id: `nft_mint_${Date.now()}`,
        tokenId: Math.floor(Math.random() * 900) + 100,
        name: mintName.trim(),
        collection: mintCollection.trim(),
        imageUrl:
          mintImageUrl.trim() ||
          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
        priceZkc: parseFloat(mintPriceZkc) || 100,
        priceEth: (parseFloat(mintPriceZkc) || 100) * 0.0007,
        owner: walletAddress || '0xUser...Wallet',
        rarity: 'Epic',
        category: mintCategory,
        likesCount: 1,
        isOwnedByMe: true,
      };

      setNfts([minted, ...nfts]);
      setIsMinting(false);
      setIsMintModalOpen(false);
      setMintName('');
      setMintImageUrl('');
      setToastType('success');
      setToastMessage(`Minted ${minted.name} directly on Sepolia Testnet! Token ID #${minted.tokenId}`);
    }, 2000);
  };

  const filteredNfts = nfts.filter((nft) => {
    const matchesSearch =
      nft.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      nft.collection.toLowerCase().includes(searchQuery.toLowerCase());

    if (selectedCategory === 'MY_NFTS') return matchesSearch && nft.isOwnedByMe;
    if (selectedCategory === 'ALL') return matchesSearch;
    return matchesSearch && nft.category.toUpperCase() === selectedCategory;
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
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-extrabold text-white uppercase tracking-wider font-mono">
              Zeikron NFT Marketplace & Studio
            </h1>
          </div>
          <p className="text-xs text-[#848E9C]">
            Trade, collect, and mint unique digital assets on the Zeikron Sepolia ecosystem.
          </p>
        </div>

        <button
          onClick={() => setIsMintModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-extrabold text-xs uppercase tracking-wider hover:opacity-90 transition-all shadow-lg shadow-cyan-500/20 flex items-center space-x-2 font-mono shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Mint New NFT Studio</span>
        </button>
      </div>

      {/* Search & Filter Tabs */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#848E9C] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search NFT name or collection..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#181A20] border border-[#2B2F36] text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        <div className="flex items-center space-x-1 overflow-x-auto w-full sm:w-auto text-xs pb-1 sm:pb-0">
          {['ALL', 'MY_NFTS', 'AVATARS', 'PASSES', 'LAND', 'ART'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-black shadow-md'
                  : 'bg-[#181A20] text-[#848E9C] hover:text-white border border-[#2B2F36]'
              }`}
            >
              {cat === 'MY_NFTS' ? '🎨 My NFT Gallery' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* NFT Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-mono">
        {filteredNfts.length === 0 ? (
          <div className="col-span-full py-12 text-center text-[#848E9C] bg-[#181A20] rounded-2xl border border-[#2B2F36]">
            No NFTs found in this category.
          </div>
        ) : (
          filteredNfts.map((nft) => (
            <div
              key={nft.id}
              className="p-4 rounded-2xl bg-[#181A20] border border-[#2B2F36] hover:border-cyan-500/50 transition-all shadow-xl group space-y-3 flex flex-col justify-between"
            >
              {/* Image & Badges */}
              <div className="relative h-48 w-full rounded-xl overflow-hidden bg-[#0B0E11]">
                <img
                  src={nft.imageUrl}
                  alt={nft.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-black/60 backdrop-blur-md text-cyan-400 border border-cyan-500/30">
                  #{nft.tokenId}
                </div>
                <div
                  className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold ${
                    nft.rarity === 'Legendary'
                      ? 'bg-amber-500 text-black'
                      : nft.rarity === 'Epic'
                      ? 'bg-purple-500 text-white'
                      : 'bg-cyan-500 text-black'
                  }`}
                >
                  {nft.rarity}
                </div>
              </div>

              {/* Details */}
              <div className="space-y-1">
                <div className="text-[10px] text-[#848E9C] uppercase font-bold">{nft.collection}</div>
                <h3 className="text-xs font-bold text-white truncate">{nft.name}</h3>
              </div>

              {/* Price & Buy Button */}
              <div className="pt-2 border-t border-[#2B2F36] flex items-center justify-between text-xs">
                <div>
                  <div className="text-[10px] text-[#848E9C]">Current Price</div>
                  <div className="font-extrabold text-cyan-400">{nft.priceZkc} ZKC</div>
                </div>

                {nft.isOwnedByMe ? (
                  <span className="px-2.5 py-1 rounded-lg bg-[#0ECB81]/20 text-[#0ECB81] text-[10px] font-bold border border-[#0ECB81]/40">
                    OWNED
                  </span>
                ) : (
                  <button
                    onClick={() => {
                      setSelectedNft(nft);
                      setIsBuyModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500 text-black font-extrabold text-[11px] hover:bg-cyan-400 transition-colors"
                  >
                    Buy NFT
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* MINT NFT MODAL */}
      {isMintModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in font-mono">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl p-6 max-w-md w-full space-y-4 relative">
            <button
              onClick={() => setIsMintModalOpen(false)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Mint New NFT Asset
              </h3>
            </div>

            <form onSubmit={handleMintNft} className="space-y-3 pt-2 text-xs">
              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  NFT Item Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cyber Genesis Guardian #01"
                  value={mintName}
                  onChange={(e) => setMintName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  Image Artwork URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={mintImageUrl}
                  onChange={(e) => setMintImageUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                    Listing Price (ZKC)
                  </label>
                  <input
                    type="number"
                    value={mintPriceZkc}
                    onChange={(e) => setMintPriceZkc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                    Category
                  </label>
                  <select
                    value={mintCategory}
                    onChange={(e) => setMintCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Avatars">Avatars</option>
                    <option value="Passes">Passes</option>
                    <option value="Land">Land</option>
                    <option value="Art">Art</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isMinting}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-extrabold uppercase tracking-wider hover:opacity-90 disabled:opacity-40 transition-all flex items-center justify-center space-x-2"
              >
                {isMinting ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Minting on Sepolia Testnet...</span>
                  </>
                ) : (
                  <span>Confirm & Mint NFT</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* BUY NFT CONFIRMATION MODAL */}
      {isBuyModalOpen && selectedNft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in font-mono">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl p-6 max-w-sm w-full space-y-4 text-center relative">
            <button
              onClick={() => setIsBuyModalOpen(false)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <img
              src={selectedNft.imageUrl}
              alt={selectedNft.name}
              className="w-32 h-32 rounded-xl mx-auto object-cover border border-cyan-500/40"
            />

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">{selectedNft.name}</h3>
              <p className="text-xs text-[#848E9C]">{selectedNft.collection}</p>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-xs space-y-1">
              <div className="flex justify-between text-[#848E9C]">
                <span>Total Price:</span>
                <strong className="text-cyan-400">{selectedNft.priceZkc} ZKC</strong>
              </div>
              <div className="flex justify-between text-[#848E9C]">
                <span>Estimated Gas:</span>
                <strong className="text-white">0.00045 ETH</strong>
              </div>
            </div>

            <button
              onClick={handleConfirmPurchase}
              className="w-full py-2.5 rounded-xl bg-cyan-500 text-black font-extrabold uppercase tracking-wider hover:bg-cyan-400 transition-colors"
            >
              Confirm Purchase
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
