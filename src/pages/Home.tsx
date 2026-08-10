import React, { useState } from 'react';
import { PriceChart } from '../components/PriceChart';
import { StatCard } from '../components/StatCard';
import { Coins, ShieldCheck, Zap, ArrowRight, CheckCircle2, Lock, Flame, Globe2, Layers, Cpu } from 'lucide-react';

interface HomeProps {
  onOpenAuth: (mode: 'login' | 'register') => void;
  setActiveTab: (tab: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onOpenAuth, setActiveTab }) => {
  const [buyAmountZkc, setBuyAmountZkc] = useState<number>(1000);
  const zkcPrice = 2.45;
  const totalCostUsd = buyAmountZkc * zkcPrice;

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-12 border-b border-[#2B2F36]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded bg-[#2B2F36] border border-[#2B2F36] text-xs font-mono font-semibold text-cyan-400">
                <span className="w-2 h-2 rounded-full bg-[#0ECB81] animate-ping" />
                <span>ZKC GENESIS TOKEN SALE LIVE</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                High Density <span className="text-cyan-400">Crypto Exchange</span> Platform
              </h1>

              <p className="text-sm sm:text-base text-[#848E9C] max-w-2xl mx-auto lg:mx-0 leading-relaxed font-sans">
                ZeikronCoin (ZKC) powers high-throughput Web3 liquidity, automated yield staking at 14.5% APY, and instant cross-chain crypto settlements.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <button
                  onClick={() => onOpenAuth('register')}
                  className="w-full sm:w-auto px-6 py-2.5 rounded font-bold text-xs uppercase tracking-wider text-black bg-cyan-500 hover:bg-cyan-400 shadow-md shadow-cyan-500/10 flex items-center justify-center space-x-2 transition-all"
                >
                  <span>Start Trading ZKC</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveTab('about')}
                  className="w-full sm:w-auto px-6 py-2.5 rounded font-bold text-xs uppercase tracking-wider text-white bg-[#2B2F36] border border-[#2B2F36] hover:bg-[#343942] transition-all"
                >
                  Read Whitepaper
                </button>
              </div>

              {/* Trust Badges */}
              <div className="pt-4 border-t border-[#2B2F36] grid grid-cols-3 gap-4 text-xs font-mono text-[#848E9C]">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-[#0ECB81]" />
                  <span>CertiK Audited</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Lock className="w-4 h-4 text-cyan-400" />
                  <span>2FA Security</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Instant Settlement</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Token Purchase Calculator */}
            <div className="lg:col-span-5">
              <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-xl space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#2B2F36]">
                  <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">Instant ZKC Purchase</h3>
                  <span className="text-xs text-cyan-400 font-mono font-bold">1 ZKC = $2.45 USD</span>
                </div>

                {/* Amount Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-white">
                    <span className="text-[#848E9C]">Purchase Amount:</span>
                    <span className="text-cyan-400 font-mono font-bold">{buyAmountZkc.toLocaleString()} ZKC</span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="50000"
                    step="100"
                    value={buyAmountZkc}
                    onChange={(e) => setBuyAmountZkc(parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-[#0B0E11] rounded appearance-none cursor-pointer accent-cyan-400"
                  />
                  <div className="flex justify-between text-[11px] text-[#848E9C] font-mono">
                    <span>100 ZKC</span>
                    <span>50,000 ZKC</span>
                  </div>
                </div>

                {/* Estimated Cost Summary */}
                <div className="p-3.5 rounded bg-[#0B0E11] border border-[#2B2F36] space-y-2">
                  <div className="flex justify-between text-xs text-[#848E9C]">
                    <span>Estimated Total Cost:</span>
                    <span className="text-base font-bold text-white font-mono">${totalCostUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-[#0ECB81] font-mono">
                    <span>Est. Yield (14.5% APY):</span>
                    <span>+{((buyAmountZkc * 0.145)).toFixed(0)} ZKC / year</span>
                  </div>
                </div>

                <button
                  onClick={() => onOpenAuth('register')}
                  className="w-full py-3 rounded font-bold text-xs uppercase tracking-wider text-black bg-cyan-500 hover:bg-cyan-400 transition-all shadow-md shadow-cyan-500/10"
                >
                  Buy {buyAmountZkc.toLocaleString()} ZKC Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Market Performance */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <PriceChart />
          </div>
          <div className="space-y-3">
            <StatCard
              title="ZKC Market Cap"
              value="$245,000,000"
              change="+12.8%"
              icon={Coins}
              iconBg="bg-[#2B2F36] text-cyan-400 border-[#2B2F36]"
            />
            <StatCard
              title="24h Trading Volume"
              value="$18,500,000"
              change="+5.4%"
              icon={Zap}
              iconBg="bg-[#2B2F36] text-cyan-400 border-[#2B2F36]"
            />
            <StatCard
              title="Staking Total Value Locked"
              value="$84,200,000"
              change="+18.2%"
              icon={Flame}
              iconBg="bg-[#2B2F36] text-amber-400 border-[#2B2F36]"
            />
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="text-center max-w-3xl mx-auto mb-8 space-y-2">
          <h2 className="text-2xl font-bold text-white">Engineered for High-Frequency Web3 Finance</h2>
          <p className="text-xs text-[#848E9C]">
            ZeikronCoin combines Solidity smart contract architecture with enterprise-grade security protocols.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3 hover:border-[#474D57] transition-all">
            <div className="w-10 h-10 rounded bg-[#2B2F36] border border-[#2B2F36] flex items-center justify-center text-cyan-400">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Smart Contract Automation</h3>
            <p className="text-xs text-[#848E9C] leading-relaxed">
              OpenZeppelin ERC-20 standard with built-in minting, burn, pausable circuit breaker, and access control.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3 hover:border-[#474D57] transition-all">
            <div className="w-10 h-10 rounded bg-[#2B2F36] border border-[#2B2F36] flex items-center justify-center text-cyan-400">
              <Globe2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Multi-Chain Interoperability</h3>
            <p className="text-xs text-[#848E9C] leading-relaxed">
              Seamlessly cross-settle assets between Ethereum Sepolia, Polygon, and EVM compatible Layer 2 networks.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3 hover:border-[#474D57] transition-all">
            <div className="w-10 h-10 rounded bg-[#2B2F36] border border-[#2B2F36] flex items-center justify-center text-[#0ECB81]">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Automated Staking Yield</h3>
            <p className="text-xs text-[#848E9C] leading-relaxed">
              Lock ZKC tokens to earn 14.5% APY yield compounded daily directly into your wallet.
            </p>
          </div>
        </div>
      </section>

      {/* Tokenomics Distribution */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="p-6 rounded-xl bg-[#181A20] border border-[#2B2F36] grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Tokenomics</span>
            <h2 className="text-xl font-bold text-white">ZeikronCoin Supply Allocation</h2>
            <p className="text-xs text-[#848E9C] leading-relaxed">
              Max Supply capped at 1,000,000,000 ZKC with deflationary token burn mechanisms and genesis reserve distribution.
            </p>

            <div className="space-y-3 pt-2">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold font-mono text-white">
                  <span>Community & Staking Rewards (40%)</span>
                  <span>400,000,000 ZKC</span>
                </div>
                <div className="w-full h-1.5 rounded bg-[#0B0E11] overflow-hidden">
                  <div className="h-full bg-cyan-400 w-[40%]" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold font-mono text-white">
                  <span>Public Sale & Liquidity (30%)</span>
                  <span>300,000,000 ZKC</span>
                </div>
                <div className="w-full h-1.5 rounded bg-[#0B0E11] overflow-hidden">
                  <div className="h-full bg-[#0ECB81] w-[30%]" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold font-mono text-white">
                  <span>Development & Reserve (20%)</span>
                  <span>200,000,000 ZKC</span>
                </div>
                <div className="w-full h-1.5 rounded bg-[#0B0E11] overflow-hidden">
                  <div className="h-full bg-amber-400 w-[20%]" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold font-mono text-white">
                  <span>Team & Advisors (10%)</span>
                  <span>100,000,000 ZKC</span>
                </div>
                <div className="w-full h-1.5 rounded bg-[#0B0E11] overflow-hidden">
                  <div className="h-full bg-[#F6465D] w-[10%]" />
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 rounded bg-[#0B0E11] border border-[#2B2F36] space-y-3">
            <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-2">Contract Technical Details</h3>
            <div className="space-y-2 text-xs font-mono text-[#EAECEF]">
              <div className="flex justify-between p-2 rounded bg-[#181A20] border border-[#2B2F36]">
                <span className="text-[#848E9C]">Contract:</span>
                <span className="text-cyan-400 truncate max-w-[200px]">0x71C7656EC7ab88b098defB751B7401B5f6d8976F</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-[#181A20] border border-[#2B2F36]">
                <span className="text-[#848E9C]">Decimals:</span>
                <span>18</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-[#181A20] border border-[#2B2F36]">
                <span className="text-[#848E9C]">Burn Function:</span>
                <span className="text-[#0ECB81]">Enabled</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-[#181A20] border border-[#2B2F36]">
                <span className="text-[#848E9C]">Pause Capability:</span>
                <span className="text-[#0ECB81]">Active (Circuit Breaker)</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
