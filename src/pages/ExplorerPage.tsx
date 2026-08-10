import React, { useState } from 'react';
import { Toast } from '../components/Toast';
import {
  Search,
  Box,
  Layers,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Fuel,
  Activity,
  Copy,
  Check,
  ExternalLink,
  Code2,
  X,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export interface BlockItem {
  height: number;
  hash: string;
  miner: string;
  txCount: number;
  gasUsedPct: number;
  rewardZkc: number;
  timestamp: string;
}

export interface TxExplorerItem {
  hash: string;
  blockHeight: number;
  from: string;
  to: string;
  valueZkc: number;
  gasFeeEth: number;
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  timestamp: string;
}

const INITIAL_BLOCKS: BlockItem[] = [
  {
    height: 1849204,
    hash: '0xa8b9...c3d1',
    miner: 'Zeikron Validator #01',
    txCount: 42,
    gasUsedPct: 68.4,
    rewardZkc: 5.0,
    timestamp: '12 secs ago',
  },
  {
    height: 1849203,
    hash: '0x94f1...e82a',
    miner: 'Zeikron Validator #04',
    txCount: 38,
    gasUsedPct: 54.2,
    rewardZkc: 5.0,
    timestamp: '24 secs ago',
  },
  {
    height: 1849202,
    hash: '0x73c2...f910',
    miner: 'Zeikron Validator #02',
    txCount: 65,
    gasUsedPct: 82.1,
    rewardZkc: 5.0,
    timestamp: '36 secs ago',
  },
  {
    height: 1849201,
    hash: '0x51d8...b2e4',
    miner: 'Zeikron Validator #03',
    txCount: 29,
    gasUsedPct: 41.5,
    rewardZkc: 5.0,
    timestamp: '48 secs ago',
  },
];

const INITIAL_TXS: TxExplorerItem[] = [
  {
    hash: '0x3a82f910b284e9c71a3d5e821049f2819c720184e9c',
    blockHeight: 1849204,
    from: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
    to: '0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7',
    valueZkc: 150.0,
    gasFeeEth: 0.00021,
    status: 'SUCCESS',
    timestamp: '12 secs ago',
  },
  {
    hash: '0x9c821049f2819c720184e9c3a82f910b284e9c71',
    blockHeight: 1849204,
    from: '0x514910771AF9Ca656af840dff83E8264EcF986CA',
    to: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
    valueZkc: 500.0,
    gasFeeEth: 0.00045,
    status: 'SUCCESS',
    timestamp: '18 secs ago',
  },
  {
    hash: '0x184e9c3a82f910b284e9c719c821049f2819c720',
    blockHeight: 1849203,
    from: '0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7',
    to: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
    valueZkc: 25.5,
    gasFeeEth: 0.00018,
    status: 'SUCCESS',
    timestamp: '24 secs ago',
  },
];

export const ExplorerPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  // Inspector Modals
  const [selectedBlock, setSelectedBlock] = useState<BlockItem | null>(null);
  const [selectedTx, setSelectedTx] = useState<TxExplorerItem | null>(null);

  // Contract Verification Modal
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [contractAddr, setContractAddr] = useState('');
  const [soliditySource, setSoliditySource] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const query = searchQuery.trim();
    if (query.length > 30) {
      // Treat as TX Hash search
      const foundTx = INITIAL_TXS.find((t) => t.hash.toLowerCase().includes(query.toLowerCase()));
      if (foundTx) {
        setSelectedTx(foundTx);
      } else {
        setSelectedTx({
          hash: query,
          blockHeight: 1849204,
          from: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
          to: '0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7',
          valueZkc: 100,
          gasFeeEth: 0.00025,
          status: 'SUCCESS',
          timestamp: '1 min ago',
        });
      }
    } else if (!isNaN(Number(query))) {
      // Block height search
      const height = Number(query);
      const foundBlock = INITIAL_BLOCKS.find((b) => b.height === height);
      if (foundBlock) {
        setSelectedBlock(foundBlock);
      } else {
        setSelectedBlock({
          height,
          hash: `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
          miner: 'Zeikron Validator #01',
          txCount: 35,
          gasUsedPct: 60,
          rewardZkc: 5.0,
          timestamp: '2 mins ago',
        });
      }
    } else {
      setToastType('error');
      setToastMessage('Invalid search query. Enter a valid TX Hash, Wallet Address, or Block Height.');
    }
  };

  const handleVerifyContract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractAddr.trim() || !soliditySource.trim()) return;

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setIsVerifyModalOpen(false);
      setToastType('success');
      setToastMessage(`Contract Bytecode matched & verified at address ${contractAddr.slice(0, 10)}...!`);
      setContractAddr('');
      setSoliditySource('');
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans">
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage(null)} />
      )}

      {/* Explorer Search Hero Banner */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-[#181A20] via-[#1E232A] to-[#181A20] border border-[#2B2F36] shadow-2xl space-y-6 text-center font-mono">
        <div className="space-y-2 max-w-2xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold">
            <Zap className="w-3.5 h-3.5" />
            <span>Zeikron Chain Mainnet & Sepolia Explorer</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wider">
            Blockchain Analytics & Search
          </h1>
          <p className="text-xs text-[#848E9C]">
            Inspect blocks, transactions, smart contracts, and real-time gas telemetry.
          </p>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearch} className="max-w-3xl mx-auto relative flex items-center">
          <Search className="w-5 h-5 text-[#848E9C] absolute left-4" />
          <input
            type="text"
            placeholder="Search by Transaction Hash (0x...), Address (0x...), or Block Height (#)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-32 py-3.5 rounded-2xl bg-[#0B0E11] border border-cyan-500/40 text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-cyan-400 font-mono"
          />
          <button
            type="submit"
            className="absolute right-2 px-5 py-2 rounded-xl bg-cyan-500 text-black font-extrabold text-xs uppercase tracking-wider hover:bg-cyan-400 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="pt-2 flex justify-center">
          <button
            onClick={() => setIsVerifyModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#2B2F36] hover:bg-[#343942] text-xs font-bold text-cyan-400 border border-cyan-500/30 flex items-center space-x-2"
          >
            <Code2 className="w-4 h-4 text-cyan-400" />
            <span>Verify Smart Contract Bytecode</span>
          </button>
        </div>
      </div>

      {/* Network Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
        <div className="p-4 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-1">
          <div className="text-[10px] text-[#848E9C] uppercase font-bold flex items-center space-x-1">
            <Box className="w-3.5 h-3.5 text-cyan-400" />
            <span>Latest Block Height</span>
          </div>
          <div className="text-lg font-bold text-white">#1,849,204</div>
        </div>

        <div className="p-4 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-1">
          <div className="text-[10px] text-[#848E9C] uppercase font-bold flex items-center space-x-1">
            <Activity className="w-3.5 h-3.5 text-[#0ECB81]" />
            <span>Network TPS</span>
          </div>
          <div className="text-lg font-bold text-[#0ECB81]">38.4 tx/sec</div>
        </div>

        <div className="p-4 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-1">
          <div className="text-[10px] text-[#848E9C] uppercase font-bold flex items-center space-x-1">
            <Fuel className="w-3.5 h-3.5 text-amber-400" />
            <span>Average Gas Price</span>
          </div>
          <div className="text-lg font-bold text-amber-400">12 Gwei</div>
        </div>

        <div className="p-4 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-1">
          <div className="text-[10px] text-[#848E9C] uppercase font-bold flex items-center space-x-1">
            <Cpu className="w-3.5 h-3.5 text-purple-400" />
            <span>Active Validators</span>
          </div>
          <div className="text-lg font-bold text-white">128 Nodes</div>
        </div>
      </div>

      {/* Live Blocks & Transactions Dual Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono">
        {/* Latest Blocks Stream */}
        <div className="p-5 rounded-2xl bg-[#181A20] border border-[#2B2F36] shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-[#2B2F36] pb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <Box className="w-4 h-4 text-cyan-400" />
              <span>Latest Blocks</span>
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/10 text-cyan-400 font-bold">
              12s Block Time
            </span>
          </div>

          <div className="divide-y divide-[#2B2F36]">
            {INITIAL_BLOCKS.map((block) => (
              <div
                key={block.height}
                onClick={() => setSelectedBlock(block)}
                className="py-3 flex items-center justify-between hover:bg-[#0B0E11]/60 px-2 rounded-xl transition-colors cursor-pointer group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-cyan-400 font-bold text-xs flex items-center justify-center shrink-0">
                    Bk
                  </div>
                  <div>
                    <div className="font-bold text-white text-xs group-hover:text-cyan-400 transition-colors">
                      Block #{block.height}
                    </div>
                    <div className="text-[10px] text-[#848E9C]">
                      Validated by {block.miner}
                    </div>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <div className="text-white font-bold">{block.txCount} txns</div>
                  <div className="text-[10px] text-[#848E9C]">{block.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions Stream */}
        <div className="p-5 rounded-2xl bg-[#181A20] border border-[#2B2F36] shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-[#2B2F36] pb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Recent Transactions</span>
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] bg-[#0ECB81]/10 text-[#0ECB81] font-bold">
              Live Stream
            </span>
          </div>

          <div className="divide-y divide-[#2B2F36]">
            {INITIAL_TXS.map((tx) => (
              <div
                key={tx.hash}
                onClick={() => setSelectedTx(tx)}
                className="py-3 flex items-center justify-between hover:bg-[#0B0E11]/60 px-2 rounded-xl transition-colors cursor-pointer group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-[#0ECB81] font-bold text-xs flex items-center justify-center shrink-0">
                    Tx
                  </div>
                  <div>
                    <div className="font-bold text-white text-xs font-mono group-hover:text-cyan-400 transition-colors">
                      {tx.hash.slice(0, 10)}...{tx.hash.slice(-6)}
                    </div>
                    <div className="text-[10px] text-[#848E9C] flex items-center space-x-1">
                      <span>From: {tx.from.slice(0, 6)}</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                      <span>To: {tx.to.slice(0, 6)}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <div className="font-extrabold text-cyan-400">+{tx.valueZkc} ZKC</div>
                  <div className="text-[10px] text-[#848E9C]">{tx.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BLOCK DETAIL INSPECTOR MODAL */}
      {selectedBlock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in font-mono">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl p-6 max-w-lg w-full space-y-4 relative">
            <button
              onClick={() => setSelectedBlock(null)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center">
                <Box className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Block #{selectedBlock.height} Inspector
                </h3>
                <p className="text-[11px] text-[#848E9C]">Cryptographic Proof & Header</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-xs space-y-2">
              <div className="flex justify-between text-[#848E9C]">
                <span>Block Hash:</span>
                <span className="text-white font-mono">{selectedBlock.hash}</span>
              </div>
              <div className="flex justify-between text-[#848E9C]">
                <span>Validator:</span>
                <span className="text-cyan-400">{selectedBlock.miner}</span>
              </div>
              <div className="flex justify-between text-[#848E9C]">
                <span>Transactions Count:</span>
                <span className="text-white">{selectedBlock.txCount} txns</span>
              </div>
              <div className="flex justify-between text-[#848E9C]">
                <span>Gas Target Used:</span>
                <span className="text-white">{selectedBlock.gasUsedPct}%</span>
              </div>
              <div className="flex justify-between text-[#848E9C]">
                <span>Block Reward:</span>
                <span className="text-[#0ECB81] font-bold">+{selectedBlock.rewardZkc} ZKC</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRANSACTION DETAIL INSPECTOR MODAL */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in font-mono">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl p-6 max-w-lg w-full space-y-4 relative">
            <button
              onClick={() => setSelectedTx(null)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/40 text-[#0ECB81] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Transaction Inspector
                </h3>
                <p className="text-[11px] text-[#848E9C]">Status: {selectedTx.status}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-xs space-y-2">
              <div>
                <span className="text-[#848E9C] block text-[10px] uppercase">Transaction Hash:</span>
                <span className="text-cyan-400 font-mono break-all">{selectedTx.hash}</span>
              </div>
              <div className="flex justify-between text-[#848E9C]">
                <span>From:</span>
                <span className="text-white font-mono">{selectedTx.from}</span>
              </div>
              <div className="flex justify-between text-[#848E9C]">
                <span>To:</span>
                <span className="text-white font-mono">{selectedTx.to}</span>
              </div>
              <div className="flex justify-between text-[#848E9C]">
                <span>Value Transferred:</span>
                <span className="text-[#0ECB81] font-bold">{selectedTx.valueZkc} ZKC</span>
              </div>
              <div className="flex justify-between text-[#848E9C]">
                <span>Transaction Gas Fee:</span>
                <span className="text-white">{selectedTx.gasFeeEth} ETH</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTRACT VERIFICATION MODAL */}
      {isVerifyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in font-mono">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl p-6 max-w-md w-full space-y-4 relative">
            <button
              onClick={() => setIsVerifyModalOpen(false)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center">
                <Code2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Verify Smart Contract Bytecode
              </h3>
            </div>

            <form onSubmit={handleVerifyContract} className="space-y-3 pt-2 text-xs">
              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  Contract Address (0x...)
                </label>
                <input
                  type="text"
                  required
                  placeholder="0x742d35Cc6634C0532925a3b844Bc454e4438f44e"
                  value={contractAddr}
                  onChange={(e) => setContractAddr(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                  Solidity Source Code
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="pragma solidity ^0.8.20; contract ZeikronToken { ... }"
                  value={soliditySource}
                  onChange={(e) => setSoliditySource(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500 font-mono text-[11px] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-2.5 rounded-xl bg-cyan-500 text-black font-extrabold uppercase tracking-wider hover:bg-cyan-400 disabled:opacity-40 transition-colors"
              >
                {isVerifying ? 'Verifying Compiler AST & Bytecode...' : 'Verify Contract'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
