import React, { useState, useEffect } from 'react';
import {
  SlidersHorizontal,
  Scale,
  RefreshCw,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  AlertCircle,
  Zap,
  RotateCcw,
  Sparkles,
  PieChart as PieIcon,
  ShieldCheck,
  Fuel,
  ArrowUpDown,
  X,
  Play,
  Layers,
} from 'lucide-react';

export interface RebalanceAsset {
  symbol: string;
  name: string;
  balance: number;
  price: number;
  valueUsd: number;
  currentPct: number;
  targetPct: number;
  color?: string;
}

interface PortfolioRebalancerProps {
  breakdown?: any[];
  totalPortfolioUsd?: number;
  onRebalanceExecuted?: (msg: string) => void;
}

const ASSET_COLORS: Record<string, string> = {
  ZKC: '#06b6d4', // Cyan
  ETH: '#818cf8', // Indigo
  USDT: '#10b981', // Emerald
  BTC: '#f59e0b', // Amber
  BNB: '#facc15', // Yellow
  SOL: '#a855f7', // Purple
  DEFAULT: '#64748b',
};

// Preset Allocations
const PRESETS = [
  {
    id: 'zkc-growth',
    label: 'ZKC Maximum Yield',
    desc: '60% ZKC, 20% ETH, 10% USDT, 10% BTC',
    allocations: { ZKC: 60, ETH: 20, USDT: 10, BTC: 10 },
  },
  {
    id: 'balanced',
    label: 'Balanced Crypto',
    desc: '35% ZKC, 35% ETH, 15% USDT, 15% BTC',
    allocations: { ZKC: 35, ETH: 35, USDT: 15, BTC: 15 },
  },
  {
    id: 'conservative',
    label: 'Conservative Stable',
    desc: '50% USDT, 20% ZKC, 20% ETH, 10% BTC',
    allocations: { USDT: 50, ZKC: 20, ETH: 20, BTC: 10 },
  },
  {
    id: 'equal',
    label: 'Equal Weight',
    desc: 'Even distribution across all assets',
    allocations: {}, // calculated dynamically
  },
];

export const PortfolioRebalancer: React.FC<PortfolioRebalancerProps> = ({
  breakdown = [],
  totalPortfolioUsd,
  onRebalanceExecuted,
}) => {
  // Raw items baseline
  const rawItems = breakdown.length > 0 ? breakdown : [
    { symbol: 'ZKC', name: 'ZeikronCoin', balance: 500, valueUsd: 1225, price: 2.45 },
    { symbol: 'ETH', name: 'Ethereum', balance: 0.5, valueUsd: 1725.1, price: 3450.2 },
    { symbol: 'USDT', name: 'Tether USD', balance: 100, valueUsd: 100, price: 1.0 },
    { symbol: 'BTC', name: 'Bitcoin', balance: 0.01, valueUsd: 682.5, price: 68250.0 },
  ];

  const calcTotalUsd = totalPortfolioUsd || rawItems.reduce((sum, item) => sum + (item.valueUsd || 0), 0);

  // Initialize targets state
  const [assets, setAssets] = useState<RebalanceAsset[]>([]);
  const [isExecutingModalOpen, setIsExecutingModalOpen] = useState(false);
  const [executionStep, setExecutionStep] = useState<number>(1);
  const [selectedPreset, setSelectedPreset] = useState<string | null>('balanced');

  useEffect(() => {
    const total = calcTotalUsd || 1;
    const initialAssets: RebalanceAsset[] = rawItems.map((item) => {
      const val = item.valueUsd || item.balance * item.price;
      const currentPct = Math.round((val / total) * 1000) / 10;
      
      // Default initial target allocation matches balanced preset or current %
      let defaultTarget = currentPct;
      if (item.symbol === 'ZKC') defaultTarget = 35;
      else if (item.symbol === 'ETH') defaultTarget = 35;
      else if (item.symbol === 'USDT') defaultTarget = 15;
      else if (item.symbol === 'BTC') defaultTarget = 15;

      return {
        symbol: item.symbol,
        name: item.name || item.symbol,
        balance: item.balance,
        price: item.price,
        valueUsd: val,
        currentPct,
        targetPct: defaultTarget,
        color: ASSET_COLORS[item.symbol] || ASSET_COLORS.DEFAULT,
      };
    });

    setAssets(initialAssets);
  }, [breakdown, totalPortfolioUsd]);

  // Total target %
  const totalTargetPct = Math.round(assets.reduce((sum, a) => sum + a.targetPct, 0) * 10) / 10;
  const isTargetValid = Math.abs(totalTargetPct - 100) < 0.1;

  // Change individual target slider
  const handleTargetChange = (symbol: string, newPct: number) => {
    setSelectedPreset(null);
    setAssets((prev) =>
      prev.map((a) => (a.symbol === symbol ? { ...a, targetPct: Math.max(0, Math.min(100, newPct)) } : a))
    );
  };

  // Apply Preset
  const applyPreset = (presetId: string) => {
    setSelectedPreset(presetId);
    if (presetId === 'equal') {
      const equalShare = Math.round((100 / assets.length) * 10) / 10;
      setAssets((prev) => prev.map((a) => ({ ...a, targetPct: equalShare })));
      return;
    }

    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    setAssets((prev) =>
      prev.map((a) => {
        const target = (preset.allocations as any)[a.symbol] ?? Math.round(100 / assets.length);
        return { ...a, targetPct: target };
      })
    );
  };

  // Auto Balance / Normalize to exactly 100%
  const autoNormalizeTargets = () => {
    if (totalTargetPct === 0) return;
    setAssets((prev) => {
      const scaled = prev.map((a) => ({
        ...a,
        targetPct: Math.round(((a.targetPct / totalTargetPct) * 100) * 10) / 10,
      }));
      return scaled;
    });
  };

  // Reset Targets to Current Allocation
  const resetToCurrent = () => {
    setSelectedPreset(null);
    setAssets((prev) => prev.map((a) => ({ ...a, targetPct: a.currentPct })));
  };

  // Compute rebalance trade requirements for each asset
  const rebalanceCalculations = assets.map((a) => {
    const targetValueUsd = (calcTotalUsd * a.targetPct) / 100;
    const deltaUsd = targetValueUsd - a.valueUsd;
    const deltaTokens = deltaUsd / a.price;
    const pctDrift = a.targetPct - a.currentPct;

    let action: 'BUY' | 'SELL' | 'HOLD' = 'HOLD';
    if (deltaUsd > 1) action = 'BUY';
    else if (deltaUsd < -1) action = 'SELL';

    return {
      ...a,
      targetValueUsd,
      deltaUsd,
      deltaTokens,
      pctDrift,
      action,
    };
  });

  const tradesToExecute = rebalanceCalculations.filter((c) => c.action !== 'HOLD');
  const totalRebalanceVolume = tradesToExecute.reduce((sum, t) => sum + Math.abs(t.deltaUsd), 0) / 2;

  // Execute Simulation Flow
  const handleExecuteRebalance = () => {
    if (!isTargetValid) return;
    setIsExecutingModalOpen(true);
    setExecutionStep(1);

    // Step 1 -> 2
    setTimeout(() => {
      setExecutionStep(2);
      // Step 2 -> 3
      setTimeout(() => {
        setExecutionStep(3);
        // Step 3 -> Complete
        setTimeout(() => {
          setExecutionStep(4);
          if (onRebalanceExecuted) {
            onRebalanceExecuted(
              `Portfolio successfully rebalanced! Executed ${tradesToExecute.length} batch trades ($${totalRebalanceVolume.toFixed(2)} volume).`
            );
          }
        }, 1200);
      }, 1200);
    }, 1200);
  };

  return (
    <div className="p-5 rounded-2xl bg-[#181A20] border border-[#2B2F36] shadow-2xl space-y-5 font-sans">
      {/* Widget Title & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2B2F36] pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <span>Portfolio Rebalancer</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/10 text-cyan-400 font-mono font-bold border border-cyan-500/30">
                AMM BATCH ENGINE
              </span>
            </h3>
            <p className="text-xs text-[#848E9C]">
              Define target asset allocations & calculate optimal batch trades
            </p>
          </div>
        </div>

        {/* Quick Action Controls */}
        <div className="flex items-center space-x-2 font-mono">
          <button
            onClick={resetToCurrent}
            className="px-2.5 py-1.5 rounded-lg bg-[#2B2F36] text-[#848E9C] hover:text-white hover:bg-[#343942] transition-colors text-xs flex items-center space-x-1"
            title="Reset target sliders to current holdings"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          {!isTargetValid && (
            <button
              onClick={autoNormalizeTargets}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 transition-all text-xs font-bold flex items-center space-x-1 animate-pulse"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Auto-Normalize (100%)</span>
            </button>
          )}
        </div>
      </div>

      {/* Preset Strategy Buttons */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-[#848E9C] uppercase font-bold flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Target Preset Strategies</span>
          </span>
          <span className={`font-bold ${isTargetValid ? 'text-[#0ECB81]' : 'text-amber-400'}`}>
            Total Target: {totalTargetPct}% {isTargetValid ? '✓' : '(Must = 100%)'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset.id)}
              className={`p-2.5 rounded-xl border text-left transition-all text-xs ${
                selectedPreset === preset.id
                  ? 'bg-cyan-500/15 border-cyan-500 text-white font-bold ring-1 ring-cyan-500'
                  : 'bg-[#0B0E11] border-[#2B2F36] text-[#848E9C] hover:border-slate-500 hover:text-white'
              }`}
            >
              <div className="text-white font-bold truncate">{preset.label}</div>
              <div className="text-[10px] text-[#848E9C] truncate">{preset.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Target Allocation Sliders Grid */}
      <div className="space-y-3 bg-[#0B0E11] p-4 rounded-xl border border-[#2B2F36]">
        <h4 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider font-mono">
          Target Allocation Sliders
        </h4>

        <div className="space-y-4">
          {rebalanceCalculations.map((item) => (
            <div key={item.symbol} className="space-y-1.5 font-mono">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-bold text-white">{item.name}</span>
                  <span className="text-[#848E9C] text-[11px]">({item.symbol})</span>
                </div>

                <div className="flex items-center space-x-3 text-xs">
                  <span className="text-[#848E9C]">
                    Current: <strong className="text-white">{item.currentPct}%</strong>
                  </span>
                  <span className="text-[#848E9C]">→</span>
                  <div className="flex items-center space-x-1">
                    <span className="text-[#848E9C]">Target:</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={1}
                      value={item.targetPct}
                      onChange={(e) => handleTargetChange(item.symbol, parseFloat(e.target.value) || 0)}
                      className="w-14 px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B2F36] text-center text-xs text-cyan-400 font-bold focus:outline-none focus:border-cyan-500"
                    />
                    <span className="text-cyan-400 font-bold">%</span>
                  </div>
                </div>
              </div>

              {/* Slider Control */}
              <div className="relative flex items-center">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={item.targetPct}
                  onChange={(e) => handleTargetChange(item.symbol, parseFloat(e.target.value))}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-[#181A20] accent-cyan-400"
                />
              </div>

              {/* Visual Breakdown Bar comparing Current vs Target */}
              <div className="flex items-center justify-between text-[11px] text-[#848E9C] pt-0.5">
                <span>Holdings: ${item.valueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                <span className={item.pctDrift > 0 ? 'text-[#0ECB81]' : item.pctDrift < 0 ? 'text-[#F6465D]' : 'text-[#848E9C]'}>
                  Drift: {item.pctDrift > 0 ? `+${item.pctDrift.toFixed(1)}%` : `${item.pctDrift.toFixed(1)}%`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Rebalance Matrix / Batch Orders */}
      <div className="space-y-3">
        <div className="flex items-center justify-between font-mono text-xs">
          <h4 className="font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Calculated Rebalance Orders ({tradesToExecute.length})</span>
          </h4>
          <span className="text-[#848E9C]">
            Total Volume: <strong className="text-white">${totalRebalanceVolume.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
          </span>
        </div>

        <div className="divide-y divide-[#2B2F36] rounded-xl bg-[#0B0E11] border border-[#2B2F36] overflow-hidden font-mono">
          {rebalanceCalculations.map((c) => (
            <div key={c.symbol} className="p-3 flex items-center justify-between text-xs hover:bg-[#181A20]/60 transition-colors">
              <div className="flex items-center space-x-3">
                <div
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: c.color }}
                />
                <div>
                  <div className="font-bold text-white flex items-center space-x-2">
                    <span>{c.symbol}</span>
                    <span className="text-[11px] text-[#848E9C]">(${c.price.toLocaleString()})</span>
                  </div>
                  <div className="text-[11px] text-[#848E9C]">
                    Current: ${c.valueUsd.toFixed(2)} ({c.currentPct}%) → Target: ${c.targetValueUsd.toFixed(2)} ({c.targetPct}%)
                  </div>
                </div>
              </div>

              <div className="text-right">
                {c.action === 'BUY' && (
                  <div className="space-y-0.5">
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/30">
                      <TrendingUp className="w-3 h-3" />
                      <span>BUY +{c.deltaTokens.toFixed(4)} {c.symbol}</span>
                    </span>
                    <div className="text-[11px] text-[#0ECB81] font-bold">+${c.deltaUsd.toFixed(2)}</div>
                  </div>
                )}

                {c.action === 'SELL' && (
                  <div className="space-y-0.5">
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#F6465D]/15 text-[#F6465D] border border-[#F6465D]/30">
                      <TrendingDown className="w-3 h-3" />
                      <span>SELL {c.deltaTokens.toFixed(4)} {c.symbol}</span>
                    </span>
                    <div className="text-[11px] text-[#F6465D] font-bold">-${Math.abs(c.deltaUsd).toFixed(2)}</div>
                  </div>
                )}

                {c.action === 'HOLD' && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#2B2F36] text-[#848E9C]">
                    IN TARGET
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Execution Control Footer */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/40 to-blue-950/40 border border-cyan-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono">
        <div className="flex items-center space-x-3 text-xs text-[#848E9C]">
          <Fuel className="w-4 h-4 text-cyan-400 shrink-0" />
          <div>
            <div className="text-white font-bold flex items-center space-x-2">
              <span>Estimated Batch Gas Fee: ~$2.15</span>
              <span className="text-[10px] text-cyan-400">(0.00062 ETH)</span>
            </div>
            <div className="text-[11px]">Route: Zeikron AMM Liquidity Router v3</div>
          </div>
        </div>

        <button
          onClick={handleExecuteRebalance}
          disabled={!isTargetValid || tradesToExecute.length === 0}
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-extrabold text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-40 transition-all shadow-lg shadow-cyan-500/20 flex items-center justify-center space-x-2"
        >
          <Play className="w-4 h-4 fill-black" />
          <span>Execute Rebalance ({tradesToExecute.length} Swaps)</span>
        </button>
      </div>

      {/* SIMULATED EXECUTION MODAL */}
      {isExecutingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 font-mono animate-fade-in">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl p-6 max-w-md w-full space-y-5 text-center relative">
            {executionStep === 4 && (
              <button
                onClick={() => setIsExecutingModalOpen(false)}
                className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center mx-auto">
              <Scale className="w-6 h-6 animate-pulse" />
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                {executionStep === 4 ? 'Portfolio Rebalanced!' : 'Executing AMM Batch Trades...'}
              </h3>
              <p className="text-xs text-[#848E9C]">
                {executionStep === 1 && 'Step 1/3: Calculating optimal slippage & liquidity routes...'}
                {executionStep === 2 && 'Step 2/3: Granting ERC-20 token allowances...'}
                {executionStep === 3 && 'Step 3/3: Executing batch swaps on Zeikron AMM...'}
                {executionStep === 4 && 'All trades executed successfully on Sepolia testnet.'}
              </p>
            </div>

            {/* Step Progress Bar */}
            <div className="space-y-2 text-xs">
              <div className="w-full bg-[#0B0E11] rounded-full h-2 border border-[#2B2F36] overflow-hidden">
                <div
                  className="bg-cyan-400 h-full transition-all duration-500"
                  style={{ width: `${(executionStep / 4) * 100}%` }}
                />
              </div>

              <div className="flex justify-between text-[10px] text-[#848E9C]">
                <span className={executionStep >= 1 ? 'text-cyan-400 font-bold' : ''}>Route</span>
                <span className={executionStep >= 2 ? 'text-cyan-400 font-bold' : ''}>Approve</span>
                <span className={executionStep >= 3 ? 'text-cyan-400 font-bold' : ''}>Batch Swap</span>
                <span className={executionStep >= 4 ? 'text-[#0ECB81] font-bold' : ''}>Done</span>
              </div>
            </div>

            {executionStep === 4 && (
              <button
                onClick={() => setIsExecutingModalOpen(false)}
                className="w-full py-2.5 rounded-xl bg-[#0ECB81] text-black font-bold text-xs uppercase tracking-wider hover:bg-[#0ECB81]/90 transition-colors"
              >
                Done & View Dashboard
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
