import React from 'react';
import { Coins, ShieldCheck, FileText, Github, Twitter, Disc as Discord } from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab }) => {
  return (
    <footer className="bg-[#181A20] border-t border-[#2B2F36] text-[#848E9C] py-10 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center space-x-2">
              <img
                src="/src/assets/images/zeikron_logo_1786318513707.jpg"
                alt="ZeikronCoin Logo"
                className="w-7 h-7 rounded object-cover border border-cyan-500/30 shadow-sm"
                referrerPolicy="no-referrer"
              />
              <span className="text-base font-bold text-white tracking-tight">ZeikronCoin</span>
            </div>
            <p className="text-xs text-[#848E9C] leading-relaxed">
              High-frequency ERC-20 token ecosystem for liquidity, automated yield staking, and instant Web3 micro-settlements.
            </p>
            <div className="flex items-center space-x-2 text-[#848E9C] pt-1">
              <a href="#" className="p-1.5 rounded bg-[#2B2F36] hover:text-white transition-colors">
                <Twitter className="w-3.5 h-3.5" />
              </a>
              <a href="#" className="p-1.5 rounded bg-[#2B2F36] hover:text-white transition-colors">
                <Github className="w-3.5 h-3.5" />
              </a>
              <a href="#" className="p-1.5 rounded bg-[#2B2F36] hover:text-white transition-colors">
                <Discord className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-[10px] font-bold text-[#848E9C] uppercase tracking-widest mb-3">Platform & Ecosystem</h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button onClick={() => setActiveTab('tokens')} className="hover:text-white transition-colors text-cyan-400 font-bold">
                  Token Directory
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('perpetuals')} className="hover:text-white transition-colors text-cyan-400 font-bold">
                  Perpetuals Trading (50x)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('nfts')} className="hover:text-white transition-colors text-cyan-400 font-bold">
                  NFT Marketplace & Studio
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('dapps')} className="hover:text-white transition-colors text-cyan-400 font-bold">
                  dApp Ecosystem Store
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('explorer')} className="hover:text-white transition-colors text-cyan-400 font-bold">
                  Blockchain Explorer
                </button>
              </li>
            </ul>
          </div>

          {/* Smart Contract Info */}
          <div>
            <h4 className="text-[10px] font-bold text-[#848E9C] uppercase tracking-widest mb-3">Tokenomics</h4>
            <ul className="space-y-1.5 text-xs font-mono">
              <li className="flex justify-between">
                <span>Token Symbol:</span>
                <span className="font-bold text-white">ZKC</span>
              </li>
              <li className="flex justify-between">
                <span>Standard:</span>
                <span className="font-bold text-white">ERC-20 (EVM)</span>
              </li>
              <li className="flex justify-between">
                <span>Max Supply:</span>
                <span className="font-bold text-white">1,000,000,000</span>
              </li>
              <li className="flex justify-between">
                <span>Network:</span>
                <span className="font-bold text-cyan-400">Sepolia / Polygon</span>
              </li>
            </ul>
          </div>

          {/* Audits & Compliance */}
          <div>
            <h4 className="text-[10px] font-bold text-[#848E9C] uppercase tracking-widest mb-3">Developer & Security</h4>
            <ul className="space-y-1.5 text-xs mb-3">
              <li>
                <button onClick={() => setActiveTab('api-docs')} className="hover:text-white transition-colors text-cyan-400 font-bold">
                  REST API Documentation
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('audit-log')} className="hover:text-white transition-colors text-cyan-400 font-bold">
                  Security Audit Trail
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('system-status')} className="hover:text-white transition-colors text-cyan-400 font-bold flex items-center space-x-1">
                  <span>System Status</span>
                  <span className="w-2 h-2 rounded-full bg-[#0ECB81] animate-pulse" />
                </button>
              </li>
            </ul>
            <div className="p-3 rounded bg-[#0B0E11] border border-[#2B2F36] space-y-1 text-xs">
              <div className="flex items-center space-x-2 text-[#0ECB81] font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>CertiK Audited Contract</span>
              </div>
              <p className="text-[11px] text-[#848E9C]">
                OpenZeppelin primitives verified with 0 critical findings.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Legal Disclaimer */}
        <div className="pt-6 border-t border-[#2B2F36] flex flex-col md:flex-row items-center justify-between text-[11px] text-[#848E9C] gap-4">
          <p>© {new Date().getFullYear()} ZeikronCoin Protocol. All rights reserved.</p>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-white">Privacy Policy</a>
            <a href="#" className="hover:text-white">Terms of Service</a>
            <a href="#" className="hover:text-white">KYC/AML Compliance</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
