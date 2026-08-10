import React from 'react';
import { ShieldCheck, Cpu, Code, Lock, Server, CheckCircle } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="text-center space-y-2">
        <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest font-mono">Protocol Specification</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">About ZeikronCoin (ZKC)</h1>
        <p className="text-xs text-[#848E9C] max-w-2xl mx-auto">
          ZeikronCoin is an open-source decentralized cryptocurrency engineered for institutional financial settlement and Web3 liquidity management.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
          <div className="w-8 h-8 rounded bg-[#2B2F36] text-cyan-400 flex items-center justify-center">
            <Cpu className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">EVM Smart Contract Architecture</h3>
          <p className="text-xs text-[#848E9C] leading-relaxed">
            Written in Solidity 0.8.20 and deployed on Ethereum Sepolia / Polygon networks. Utilizes OpenZeppelin Context, Ownable, and Pausable abstractions for complete audit transparency.
          </p>
        </div>

        <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
          <div className="w-8 h-8 rounded bg-[#2B2F36] text-cyan-400 flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Institutional Security Model</h3>
          <p className="text-xs text-[#848E9C] leading-relaxed">
            Protected with bcrypt password salt hashing, JWT access & refresh token rotation, optional two-factor authenticator (TOTP), and strict Role-Based Access Control (RBAC).
          </p>
        </div>
      </div>

      <div className="p-6 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider">Technical Highlights</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#EAECEF]">
          <div className="flex items-start space-x-2.5">
            <CheckCircle className="w-4 h-4 text-[#0ECB81] shrink-0 mt-0.5" />
            <span className="font-mono">1,000,000,000 ZKC Maximum Capped Supply</span>
          </div>
          <div className="flex items-start space-x-2.5">
            <CheckCircle className="w-4 h-4 text-[#0ECB81] shrink-0 mt-0.5" />
            <span className="font-mono">Emergency Pause / Unpause Circuit Breakers</span>
          </div>
          <div className="flex items-start space-x-2.5">
            <CheckCircle className="w-4 h-4 text-[#0ECB81] shrink-0 mt-0.5" />
            <span className="font-mono font-bold">Built-in Deflationary Token Burn Engine</span>
          </div>
          <div className="flex items-start space-x-2.5">
            <CheckCircle className="w-4 h-4 text-[#0ECB81] shrink-0 mt-0.5" />
            <span className="font-mono">Sub-second REST API response times via Node.js Express</span>
          </div>
        </div>
      </div>
    </div>
  );
};
