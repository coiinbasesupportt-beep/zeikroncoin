import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Info, Zap, BarChart2, ShieldCheck, Activity } from 'lucide-react';

interface PriceTooltipProps {
  symbol?: string;
  name?: string;
  priceUsd?: number;
  change24h?: number;
  high24h?: number;
  low24h?: number;
  volume24h?: string;
  marketCap?: string;
  children: React.ReactNode;
}

export const PriceTooltip: React.FC<PriceTooltipProps> = ({
  symbol = 'ZKC',
  name = 'ZeikronCoin',
  priceUsd = 2.45,
  change24h = 12.8,
  high24h = 2.68,
  low24h = 2.12,
  volume24h = '$14,250,920',
  marketCap = '$245,000,000',
  children,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const isPositive = change24h >= 0;

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}

      {isVisible && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-72 p-4 rounded-xl bg-[#181A20] border border-cyan-500/40 shadow-2xl z-50 animate-fade-in pointer-events-none text-left">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#2B2F36]">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center font-bold text-xs text-cyan-400">
                {symbol.charAt(0)}
              </div>
              <div>
                <h4 className="text-xs font-bold text-white leading-tight">{name}</h4>
                <p className="text-[10px] font-mono text-[#848E9C] uppercase">{symbol} / USD</p>
              </div>
            </div>
            <div className="flex items-center space-x-1 px-1.5 py-0.5 rounded bg-[#0ECB81]/10 text-[#0ECB81] text-[10px] font-mono">
              <Activity className="w-3 h-3 animate-pulse" />
              <span>LIVE</span>
            </div>
          </div>

          {/* Current Price Big Display */}
          <div className="my-3 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-white">${priceUsd.toFixed(2)}</span>
            <div
              className={`flex items-center text-xs font-mono font-bold px-2 py-0.5 rounded ${
                isPositive ? 'bg-[#0ECB81]/15 text-[#0ECB81]' : 'bg-[#F6465D]/15 text-[#F6465D]'
              }`}
            >
              {isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
              {isPositive ? '+' : ''}
              {change24h}%
            </div>
          </div>

          {/* Mini Sparkline Chart Representation */}
          <div className="h-8 w-full my-2 flex items-end space-x-1">
            {[40, 45, 42, 55, 50, 65, 60, 75, 70, 85, 80, 95].map((val, idx) => (
              <div
                key={idx}
                className={`flex-1 rounded-t transition-all ${
                  isPositive ? 'bg-cyan-500/60' : 'bg-red-500/60'
                }`}
                style={{ height: `${val}%` }}
              />
            ))}
          </div>

          {/* 24h Stats Grid */}
          <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-[#2B2F36]">
            <div>
              <span className="text-[#848E9C] block">24h High</span>
              <span className="font-mono text-white font-semibold">${high24h.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-[#848E9C] block">24h Low</span>
              <span className="font-mono text-white font-semibold">${low24h.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-[#848E9C] block">24h Volume</span>
              <span className="font-mono text-white font-semibold">{volume24h}</span>
            </div>
            <div>
              <span className="text-[#848E9C] block">Market Cap</span>
              <span className="font-mono text-white font-semibold">{marketCap}</span>
            </div>
          </div>

          {/* Footer Note */}
          <div className="mt-3 pt-2 border-t border-[#2B2F36] flex items-center justify-between text-[10px] text-[#848E9C]">
            <span className="flex items-center">
              <Zap className="w-3 h-3 text-cyan-400 mr-1" />
              Zeikron Oracle Feed
            </span>
            <span>Sepolia Mainnet</span>
          </div>
        </div>
      )}
    </div>
  );
};
