import React, { useState, useRef, useEffect } from 'react';
import { useWallet } from '../context/WalletContext';
import { SUPPORTED_NETWORKS, NetworkConfig } from '../config/networks';
import { Globe, ChevronDown, Check, AlertTriangle } from 'lucide-react';

interface NetworkSelectorProps {
  compact?: boolean;
}

export const NetworkSelector: React.FC<NetworkSelectorProps> = ({ compact = false }) => {
  const { chainId, networkConfig, switchNetwork, isTestnet } = useWallet();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectNetwork = async (targetChainId: number) => {
    setIsOpen(false);
    await switchNetwork(targetChainId);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border transition-all text-xs font-mono font-bold focus:outline-none ${
          isTestnet
            ? 'bg-purple-500/10 border-purple-500/40 text-purple-300 hover:bg-purple-500/20'
            : 'bg-[#2B2F36] border-[#383E4B] text-white hover:bg-[#343942]'
        }`}
        title="Select EVM Network"
      >
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: networkConfig.badgeColor }}
        />
        <span className="truncate max-w-[110px] sm:max-w-none">
          {networkConfig.shortName}
        </span>
        {isTestnet && (
          <span className="px-1.5 py-0.2 text-[9px] font-mono font-extrabold rounded bg-purple-500/30 text-purple-200 uppercase tracking-wide">
            TESTNET
          </span>
        )}
        <ChevronDown className={`w-3.5 h-3.5 text-[#848E9C] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
          <div className="px-3 py-1.5 border-b border-[#2B2F36] flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#848E9C] uppercase tracking-wider flex items-center space-x-1">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>Supported EVM Networks</span>
            </span>
          </div>

          <div className="py-1 max-h-72 overflow-y-auto">
            {Object.values(SUPPORTED_NETWORKS).map((net: NetworkConfig) => {
              const isSelected = net.chainId === chainId;
              return (
                <button
                  key={net.chainId}
                  type="button"
                  onClick={() => handleSelectNetwork(net.chainId)}
                  className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between hover:bg-[#2B2F36] transition-colors ${
                    isSelected ? 'bg-[#2B2F36]/80 text-white font-bold' : 'text-[#EAECEF]'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: net.badgeColor }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1.5">
                        <span className="truncate font-semibold">{net.name}</span>
                        {net.isTestnet && (
                          <span className="px-1 py-0.2 text-[8px] font-mono font-bold rounded bg-purple-500/30 text-purple-300 uppercase">
                            TESTNET
                          </span>
                        )}
                      </div>
                      <span className="block text-[10px] text-[#848E9C] font-mono">
                        Native: {net.symbol} (Chain ID {net.chainId})
                      </span>
                    </div>
                  </div>

                  {isSelected && <Check className="w-4 h-4 text-cyan-400 shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>

          {isTestnet && (
            <div className="px-3 py-2 border-t border-[#2B2F36] bg-purple-500/5 text-[10px] text-purple-300 flex items-start space-x-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
              <span>Sepolia testnet uses worthless test ETH. Switch to Ethereum, BNB Chain, or Base for real funds.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
