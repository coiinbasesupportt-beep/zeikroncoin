import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Toast } from '../components/Toast';
import {
  TrendingUp,
  TrendingDown,
  Sliders,
  DollarSign,
  Activity,
  Zap,
  ShieldAlert,
  ArrowUpDown,
  Maximize2,
  Check,
  X,
  Layers,
  Fuel,
  Info,
  Play,
  RotateCcw,
} from 'lucide-react';

interface PerpPosition {
  id: string;
  pair: string;
  side: 'LONG' | 'SHORT';
  leverage: number;
  entryPrice: number;
  markPrice: number;
  liquidationPrice: number;
  sizeTokens: number;
  marginUsd: number;
  pnlUsd: number;
  pnlPct: number;
  tpPrice?: number;
  slPrice?: number;
}

const PERP_PAIRS = [
  { symbol: 'ZKC-PERP', name: 'Zeikron Coin', price: 2.45, change24h: 12.8, fundingRate: '+0.012%' },
  { symbol: 'ETH-PERP', name: 'Ethereum', price: 3450.2, change24h: 3.4, fundingRate: '+0.008%' },
  { symbol: 'BTC-PERP', name: 'Bitcoin', price: 68250.0, change24h: -1.2, fundingRate: '-0.004%' },
  { symbol: 'SOL-PERP', name: 'Solana', price: 148.5, change24h: 8.9, fundingRate: '+0.015%' },
];

export const PerpetualsPage: React.FC = () => {
  const { user } = useAuth();

  const [selectedPair, setSelectedPair] = useState(PERP_PAIRS[0]);
  const [side, setSide] = useState<'LONG' | 'SHORT'>('LONG');
  const [leverage, setLeverage] = useState<number>(10);
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [marginUsdInput, setMarginUsdInput] = useState<string>('100');
  const [limitPriceInput, setLimitPriceInput] = useState<string>('2.45');
  const [tpInput, setTpInput] = useState<string>('');
  const [slInput, setSlInput] = useState<string>('');

  // Positions
  const [positions, setPositions] = useState<PerpPosition[]>([
    {
      id: 'pos_1',
      pair: 'ZKC-PERP',
      side: 'LONG',
      leverage: 20,
      entryPrice: 2.2,
      markPrice: 2.45,
      liquidationPrice: 2.09,
      sizeTokens: 1000,
      marginUsd: 110,
      pnlUsd: 250,
      pnlPct: 227.27,
      tpPrice: 3.0,
      slPrice: 2.1,
    },
  ]);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  // Calculate order details
  const marginUsd = parseFloat(marginUsdInput) || 0;
  const positionSizeUsd = marginUsd * leverage;
  const positionSizeTokens = positionSizeUsd / selectedPair.price;

  // Approx Liquidation Price
  const liqPrice =
    side === 'LONG'
      ? selectedPair.price * (1 - 0.9 / leverage)
      : selectedPair.price * (1 + 0.9 / leverage);

  // Handle Submit Order
  const handleOpenPosition = (e: React.FormEvent) => {
    e.preventDefault();
    if (marginUsd <= 0) return;

    const newPos: PerpPosition = {
      id: `pos_${Date.now()}`,
      pair: selectedPair.symbol,
      side,
      leverage,
      entryPrice: selectedPair.price,
      markPrice: selectedPair.price,
      liquidationPrice: liqPrice,
      sizeTokens: positionSizeTokens,
      marginUsd,
      pnlUsd: 0,
      pnlPct: 0,
      tpPrice: tpInput ? parseFloat(tpInput) : undefined,
      slPrice: slInput ? parseFloat(slInput) : undefined,
    };

    setPositions([newPos, ...positions]);
    setToastType('success');
    setToastMessage(
      `Opened ${leverage}x ${side} position on ${selectedPair.symbol} ($${positionSizeUsd.toFixed(2)} position size)!`
    );
  };

  // Close Position
  const handleClosePosition = (id: string) => {
    const pos = positions.find((p) => p.id === id);
    setPositions(positions.filter((p) => p.id !== id));
    if (pos) {
      setToastType('success');
      setToastMessage(`Closed ${pos.side} position on ${pos.pair} with PnL of +$${pos.pnlUsd.toFixed(2)}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 font-sans">
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage(null)} />
      )}

      {/* Top Header Bar with Live Pair Ticker & Stats */}
      <div className="p-5 rounded-2xl bg-[#181A20] border border-[#2B2F36] shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono">
        {/* Pair Selector dropdown & current price */}
        <div className="flex items-center space-x-4">
          <select
            value={selectedPair.symbol}
            onChange={(e) => {
              const pair = PERP_PAIRS.find((p) => p.symbol === e.target.value);
              if (pair) setSelectedPair(pair);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#0B0E11] border border-cyan-500/40 text-cyan-400 font-extrabold text-sm focus:outline-none"
          >
            {PERP_PAIRS.map((p) => (
              <option key={p.symbol} value={p.symbol}>
                {p.symbol} ({p.name})
              </option>
            ))}
          </select>

          <div>
            <div className="text-lg font-black text-white flex items-center space-x-2">
              <span>${selectedPair.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              <span
                className={`text-xs font-bold ${
                  selectedPair.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                }`}
              >
                {selectedPair.change24h >= 0 ? `+${selectedPair.change24h}%` : `${selectedPair.change24h}%`}
              </span>
            </div>
            <div className="text-[10px] text-[#848E9C]">Mark Price / Index Price</div>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs border-t md:border-t-0 md:border-l border-[#2B2F36] pt-3 md:pt-0 md:pl-6">
          <div>
            <div className="text-[#848E9C] text-[10px]">Funding Rate (1h)</div>
            <div className="text-cyan-400 font-bold">{selectedPair.fundingRate}</div>
          </div>
          <div>
            <div className="text-[#848E9C] text-[10px]">24h Volume</div>
            <div className="text-white font-bold">$184.2M</div>
          </div>
          <div>
            <div className="text-[#848E9C] text-[10px]">Open Interest</div>
            <div className="text-white font-bold">$42.8M</div>
          </div>
          <div>
            <div className="text-[#848E9C] text-[10px]">Max Leverage</div>
            <div className="text-amber-400 font-bold">50x Cross/Iso</div>
          </div>
        </div>
      </div>

      {/* Main Trading Terminal Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono">
        {/* Left Column: Simulated Candlestick Chart & Order Book */}
        <div className="lg:col-span-2 space-y-6">
          {/* Simulated TradingView Chart Container */}
          <div className="p-5 rounded-2xl bg-[#181A20] border border-[#2B2F36] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#2B2F36] pb-3 text-xs">
              <div className="flex items-center space-x-2">
                <span className="font-bold text-white">{selectedPair.symbol}</span>
                <span className="text-[#848E9C]">|</span>
                {['1m', '5m', '15m', '1h', '4h', '1d'].map((tf) => (
                  <button
                    key={tf}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      tf === '15m' ? 'bg-cyan-500 text-black' : 'text-[#848E9C] hover:text-white'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
              <div className="flex items-center space-x-2 text-[#848E9C]">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Live Feed</span>
              </div>
            </div>

            {/* Visual Simulated Candlestick Graphic */}
            <div className="h-64 rounded-xl bg-[#0B0E11] border border-[#2B2F36] p-4 relative flex items-end justify-between overflow-hidden">
              <div className="absolute top-3 left-4 text-[10px] text-[#848E9C] space-y-0.5">
                <div>O: 2.41 H: 2.52 L: 2.38 C: 2.45</div>
                <div>Vol: 4.82M ZKC</div>
              </div>

              {/* Simulated Candlesticks */}
              {Array.from({ length: 24 }).map((_, i) => {
                const isGreen = i % 3 !== 0;
                const height = Math.floor(Math.random() * 120) + 30;
                return (
                  <div key={i} className="flex flex-col items-center group relative cursor-pointer">
                    <div className="w-[1px] bg-slate-500 h-full min-h-[40px] absolute" />
                    <div
                      className={`w-2.5 sm:w-3.5 z-10 rounded-sm ${
                        isGreen ? 'bg-[#0ECB81]' : 'bg-[#F6465D]'
                      }`}
                      style={{ height: `${height}px` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Open Positions Table */}
          <div className="p-5 rounded-2xl bg-[#181A20] border border-[#2B2F36] shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Open Perpetual Positions ({positions.length})</span>
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0B0E11] text-[10px] text-[#848E9C] uppercase border-b border-[#2B2F36]">
                    <th className="py-2.5 px-3">Pair & Side</th>
                    <th className="py-2.5 px-3">Margin</th>
                    <th className="py-2.5 px-3 text-right">Entry / Mark</th>
                    <th className="py-2.5 px-3 text-right">Liq. Price</th>
                    <th className="py-2.5 px-3 text-right">Unrealized PnL</th>
                    <th className="py-2.5 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B2F36]">
                  {positions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-[#848E9C]">
                        No active perpetual positions.
                      </td>
                    </tr>
                  ) : (
                    positions.map((pos) => (
                      <tr key={pos.id} className="hover:bg-[#0B0E11]/60 transition-colors">
                        <td className="py-3 px-3">
                          <div className="flex items-center space-x-2">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                pos.side === 'LONG'
                                  ? 'bg-[#0ECB81]/20 text-[#0ECB81]'
                                  : 'bg-[#F6465D]/20 text-[#F6465D]'
                              }`}
                            >
                              {pos.side} {pos.leverage}x
                            </span>
                            <span className="font-bold text-white">{pos.pair}</span>
                          </div>
                        </td>

                        <td className="py-3 px-3">
                          <div className="font-bold text-white">${pos.marginUsd.toFixed(2)}</div>
                          <div className="text-[10px] text-[#848E9C]">
                            Size: ${(pos.marginUsd * pos.leverage).toFixed(2)}
                          </div>
                        </td>

                        <td className="py-3 px-3 text-right">
                          <div className="text-white font-bold">${pos.entryPrice.toFixed(2)}</div>
                          <div className="text-[10px] text-cyan-400">${pos.markPrice.toFixed(2)}</div>
                        </td>

                        <td className="py-3 px-3 text-right font-bold text-amber-400">
                          ${pos.liquidationPrice.toFixed(2)}
                        </td>

                        <td className="py-3 px-3 text-right">
                          <div
                            className={`font-bold ${
                              pos.pnlUsd >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                            }`}
                          >
                            {pos.pnlUsd >= 0 ? `+$${pos.pnlUsd.toFixed(2)}` : `-$${Math.abs(pos.pnlUsd).toFixed(2)}`}
                          </div>
                          <div
                            className={`text-[10px] font-bold ${
                              pos.pnlPct >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                            }`}
                          >
                            ({pos.pnlPct >= 0 ? `+${pos.pnlPct.toFixed(2)}%` : `${pos.pnlPct.toFixed(2)}%`})
                          </div>
                        </td>

                        <td className="py-3 px-3 text-center">
                          <button
                            onClick={() => handleClosePosition(pos.id)}
                            className="px-2.5 py-1 rounded bg-[#F6465D]/20 text-[#F6465D] hover:bg-[#F6465D]/30 border border-[#F6465D]/40 font-bold text-[10px] transition-all"
                          >
                            Market Close
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Order Entry Desk */}
        <div className="p-5 rounded-2xl bg-[#181A20] border border-[#2B2F36] shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-[#2B2F36] pb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>Perpetual Order Entry</span>
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/20 text-cyan-400 font-bold">
              0.02% Taker
            </span>
          </div>

          {/* Long / Short Tabs */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => setSide('LONG')}
              className={`py-2 rounded-xl font-bold uppercase transition-all flex items-center justify-center space-x-1.5 ${
                side === 'LONG'
                  ? 'bg-[#0ECB81] text-black shadow-lg shadow-[#0ECB81]/20'
                  : 'bg-[#0B0E11] text-[#848E9C] hover:text-white border border-[#2B2F36]'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Long / Buy</span>
            </button>

            <button
              onClick={() => setSide('SHORT')}
              className={`py-2 rounded-xl font-bold uppercase transition-all flex items-center justify-center space-x-1.5 ${
                side === 'SHORT'
                  ? 'bg-[#F6465D] text-white shadow-lg shadow-[#F6465D]/20'
                  : 'bg-[#0B0E11] text-[#848E9C] hover:text-white border border-[#2B2F36]'
              }`}
            >
              <TrendingDown className="w-4 h-4" />
              <span>Short / Sell</span>
            </button>
          </div>

          {/* Leverage Selector Slider */}
          <div className="space-y-2 bg-[#0B0E11] p-3 rounded-xl border border-[#2B2F36] text-xs">
            <div className="flex justify-between">
              <span className="text-[#848E9C]">Leverage Multiplier:</span>
              <span className="font-bold text-cyan-400">{leverage}x Cross</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              step="1"
              value={leverage}
              onChange={(e) => setLeverage(parseInt(e.target.value))}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-[#181A20] accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] text-[#848E9C]">
              <span>1x</span>
              <span>10x</span>
              <span>25x</span>
              <span>50x</span>
            </div>
          </div>

          {/* Order Inputs Form */}
          <form onSubmit={handleOpenPosition} className="space-y-3 text-xs">
            <div>
              <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                Margin Amount (USDT / ZKC)
              </label>
              <input
                type="number"
                required
                min="10"
                step="5"
                value={marginUsdInput}
                onChange={(e) => setMarginUsdInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500 font-bold"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B2F36] space-y-1 text-[11px] text-[#848E9C]">
              <div className="flex justify-between">
                <span>Position Size:</span>
                <strong className="text-white">${positionSizeUsd.toFixed(2)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Tokens Volume:</span>
                <strong className="text-white">{positionSizeTokens.toFixed(2)} {selectedPair.symbol.split('-')[0]}</strong>
              </div>
              <div className="flex justify-between">
                <span>Est. Liq Price:</span>
                <strong className="text-amber-400">${liqPrice.toFixed(2)}</strong>
              </div>
            </div>

            <button
              type="submit"
              className={`w-full py-3 rounded-xl font-extrabold uppercase tracking-wider transition-all flex items-center justify-center space-x-2 ${
                side === 'LONG'
                  ? 'bg-[#0ECB81] text-black hover:bg-[#0ECB81]/90 shadow-lg shadow-[#0ECB81]/20'
                  : 'bg-[#F6465D] text-white hover:bg-[#F6465D]/90 shadow-lg shadow-[#F6465D]/20'
              }`}
            >
              <span>Confirm {leverage}x {side} Order</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
