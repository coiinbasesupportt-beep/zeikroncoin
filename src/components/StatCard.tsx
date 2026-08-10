import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon: LucideIcon;
  iconBg?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon: Icon,
  iconBg = 'bg-[#2B2F36] text-cyan-400 border-[#2B2F36]',
}) => {
  return (
    <div className="p-4 rounded-xl bg-[#181A20] border border-[#2B2F36] hover:border-[#474D57] transition-all">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-bold text-[#848E9C] uppercase tracking-widest">{title}</span>
        <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="flex items-baseline justify-between">
        <span className="text-xl font-bold text-white tracking-tight font-mono">{value}</span>
        {change && (
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded font-mono ${
              isPositive
                ? 'bg-[#0ECB81]/10 text-[#0ECB81] border border-[#0ECB81]/20'
                : 'bg-[#F6465D]/10 text-[#F6465D] border border-[#F6465D]/20'
            }`}
          >
            {change}
          </span>
        )}
      </div>
    </div>
  );
};
