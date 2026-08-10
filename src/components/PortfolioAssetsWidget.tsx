import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieIcon, DollarSign, Percent, ShieldCheck, Wallet, ArrowUpRight } from 'lucide-react';

export interface AssetHoldingsItem {
  symbol: string;
  name: string;
  balance: number;
  valueUsd: number;
  price: number;
  color?: string;
}

interface PortfolioAssetsWidgetProps {
  breakdown: AssetHoldingsItem[];
  totalPortfolioUsd?: number;
  onNavigateToSend?: () => void;
}

// Brand color palette for assets
const ASSET_COLORS: Record<string, string> = {
  ZKC: '#06b6d4', // Cyan
  ETH: '#818cf8', // Purple / Indigo
  USDT: '#10b981', // Emerald / Mint
  BTC: '#f59e0b', // Amber / Gold
  BNB: '#facc15', // Yellow
  SOL: '#a855f7', // Purple
  DEFAULT: '#64748b',
};

const CustomDonutTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const total = payload[0].chartData ? payload[0].chartData.reduce((acc: number, item: any) => acc + item.valueUsd, 0) : 0;
    const share = total > 0 ? ((data.valueUsd / total) * 100).toFixed(1) : '0.0';

    return (
      <div className="p-3 rounded-lg bg-[#181A20]/95 backdrop-blur-md border border-[#2B2F36] shadow-2xl space-y-1 font-mono text-xs z-50 min-w-[160px]">
        <div className="flex items-center justify-between border-b border-[#2B2F36] pb-1.5 mb-1">
          <div className="flex items-center space-x-2">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: data.color || ASSET_COLORS[data.symbol] || ASSET_COLORS.DEFAULT }}
            />
            <span className="font-bold text-white">{data.name} ({data.symbol})</span>
          </div>
          <span className="text-[10px] text-cyan-400 font-bold">{share}%</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-[#848E9C]">Value:</span>
          <span className="font-bold text-white">${data.valueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="flex justify-between text-[11px]">
          <span className="text-[#848E9C]">Holdings:</span>
          <span className="text-gray-300">{data.balance} {data.symbol}</span>
        </div>
        <div className="flex justify-between text-[10px] text-[#848E9C]">
          <span>Unit Price:</span>
          <span>${data.price?.toLocaleString()}</span>
        </div>
      </div>
    );
  }
  return null;
};

export const PortfolioAssetsWidget: React.FC<PortfolioAssetsWidgetProps> = ({
  breakdown = [],
  totalPortfolioUsd,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Compute total portfolio value if not passed
  const calculatedTotal = totalPortfolioUsd || breakdown.reduce((acc, item) => acc + item.valueUsd, 0);

  // Fallback default assets if user has no data loaded yet
  const itemsWithColor = (breakdown.length > 0 ? breakdown : [
    { symbol: 'ZKC', name: 'ZeikronCoin', balance: 500, valueUsd: 1225, price: 2.45 },
    { symbol: 'ETH', name: 'Ethereum', balance: 0.5, valueUsd: 1725.1, price: 3450.2 },
    { symbol: 'USDT', name: 'Tether USD', balance: 100, valueUsd: 100, price: 1.0 },
    { symbol: 'BTC', name: 'Bitcoin', balance: 0.01, valueUsd: 682.5, price: 68250.0 },
  ]).map((item) => ({
    ...item,
    color: ASSET_COLORS[item.symbol] || ASSET_COLORS.DEFAULT,
  }));

  const activeAsset = activeIndex !== null ? itemsWithColor[activeIndex] : null;

  return (
    <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#2B2F36] pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <PieIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Portfolio Assets</h3>
            <p className="text-[10px] text-[#848E9C]">Asset allocation & holdings breakdown</p>
          </div>
        </div>

        <div className="text-right font-mono">
          <span className="text-[10px] text-[#848E9C] block uppercase">Total Balance</span>
          <span className="text-sm font-bold text-white">
            ${calculatedTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Donut Chart & Center Info */}
      <div className="relative h-56 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={itemsWithColor}
              dataKey="valueUsd"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={4}
              cornerRadius={4}
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {itemsWithColor.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  stroke="#181A20"
                  strokeWidth={2}
                  style={{
                    filter: activeIndex === index ? `drop-shadow(0px 0px 8px ${entry.color}80)` : 'none',
                    transform: activeIndex === index ? 'scale(1.04)' : 'scale(1)',
                    transformOrigin: 'center center',
                    transition: 'all 0.2s ease-in-out',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomDonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Donut Ring Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          {activeAsset ? (
            <div className="animate-fade-in space-y-0.5">
              <span className="text-[10px] text-[#848E9C] font-mono font-bold uppercase">{activeAsset.symbol} Share</span>
              <span className="text-base font-bold text-white font-mono block">
                {calculatedTotal > 0 ? ((activeAsset.valueUsd / calculatedTotal) * 100).toFixed(1) : 0}%
              </span>
              <span className="text-[10px] text-cyan-400 font-mono block">
                ${activeAsset.valueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          ) : (
            <div className="space-y-0.5">
              <span className="text-[10px] text-[#848E9C] font-mono font-bold uppercase">Holdings</span>
              <span className="text-sm font-bold text-white font-mono block">{itemsWithColor.length} Tokens</span>
              <span className="text-[9px] text-[#848E9C] block">Hover for details</span>
            </div>
          )}
        </div>
      </div>

      {/* Asset Breakdown List / Interactive Legend */}
      <div className="space-y-2 pt-2 border-t border-[#2B2F36]">
        {itemsWithColor.map((item, index) => {
          const share = calculatedTotal > 0 ? ((item.valueUsd / calculatedTotal) * 100).toFixed(1) : '0.0';
          const isHovered = activeIndex === index;

          return (
            <div
              key={item.symbol}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              className={`p-2.5 rounded-lg transition-all duration-200 cursor-pointer border ${
                isHovered
                  ? 'bg-[#2B2F36]/80 border-cyan-500/40 shadow-lg scale-[1.01]'
                  : 'bg-[#0B0E11] border-[#2B2F36] hover:border-[#3b404b]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div
                    className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                    style={{ backgroundColor: item.color }}
                  />
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-xs font-bold text-white">{item.name}</span>
                      <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-1 py-0.2 rounded">
                        {item.symbol}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#848E9C] font-mono block">
                      {item.balance} {item.symbol}
                    </span>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <div className="flex items-center justify-end space-x-1">
                    <span className="text-xs font-bold text-white">
                      ${item.valueUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-[10px] text-[#848E9C] font-bold">({share}%)</span>
                  </div>
                  <span className="text-[10px] text-[#848E9C] block">
                    ${item.price?.toLocaleString()} / unit
                  </span>
                </div>
              </div>

              {/* Mini Allocation Progress Bar */}
              <div className="w-full h-1 bg-[#181A20] rounded-full overflow-hidden mt-2">
                <div
                  className="h-full transition-all duration-500 rounded-full"
                  style={{
                    width: `${share}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
