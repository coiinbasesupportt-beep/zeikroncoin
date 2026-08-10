import React from 'react';
import { Flame, CheckCircle2, Zap } from 'lucide-react';

export const Pricing: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="text-center space-y-2">
        <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest font-mono">Transparent Fee Schedule</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Staking Yield & Platform Fees</h1>
        <p className="text-xs text-[#848E9C] max-w-2xl mx-auto">
          ZeikronCoin maintains zero deposit fees, low fixed gas withdrawal rates, and automated yield staking.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Crypto Deposits</h3>
          <p className="text-2xl font-extrabold text-[#0ECB81] font-mono">0% Fee</p>
          <p className="text-xs text-[#848E9C]">Zero platform charges for incoming crypto deposits.</p>
          <ul className="space-y-2 text-xs text-[#EAECEF] pt-2 border-t border-[#2B2F36]">
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0ECB81]" />
              <span>Instant Confirmation</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0ECB81]" />
              <span>ZKC, ETH, BTC, USDT Supported</span>
            </li>
          </ul>
        </div>

        <div className="p-5 rounded-xl bg-[#181A20] border border-cyan-500/50 relative space-y-3 shadow-xl">
          <div className="absolute -top-3 right-4 px-2.5 py-0.5 rounded bg-cyan-500 text-black font-extrabold text-[9px] uppercase tracking-wider font-mono">
            Recommended
          </div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Automated Staking</h3>
          <p className="text-2xl font-extrabold text-cyan-400 font-mono">14.5% APY</p>
          <p className="text-xs text-[#848E9C]">Earn daily ZKC compounding rewards directly in wallet.</p>
          <ul className="space-y-2 text-xs text-[#EAECEF] pt-2 border-t border-[#2B2F36]">
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Daily Compound Yield</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>No Lockup Penalties</span>
            </li>
          </ul>
        </div>

        <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Withdrawals</h3>
          <p className="text-2xl font-extrabold text-indigo-400 font-mono">Fixed Rate</p>
          <p className="text-xs text-[#848E9C]">Network gas cost fixed at 1.5 ZKC per transfer.</p>
          <ul className="space-y-2 text-xs text-[#EAECEF] pt-2 border-t border-[#2B2F36]">
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Multi-sig Admin Protection</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Real-time Status Tracking</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
