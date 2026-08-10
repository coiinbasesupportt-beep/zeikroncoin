import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Bar,
  ComposedChart,
} from 'recharts';
import { TrendingUp, TrendingDown, Activity, RefreshCw, Zap, Maximize2, Layers } from 'lucide-react';

export interface PricePoint {
  time: string;
  price: number;
  volume: number;
  high: number;
  low: number;
  timestamp: number;
}

interface PriceChartProps {
  title?: string;
  symbol?: string;
  currentPrice?: number;
  change24h?: number;
  onPriceUpdate?: (currentPrice: number) => void;
}

type Timeframe = '1H' | '24H' | '7D' | '1M' | '1Y' | 'ALL';

// Helper to generate realistic historical data for different timeframes
const generateHistoricalData = (tf: Timeframe, basePrice = 2.45): PricePoint[] => {
  const points: PricePoint[] = [];
  const now = Date.now();
  
  let count = 24;
  let intervalMs = 3600 * 1000; // 1 hour steps
  let volatility = 0.015;

  switch (tf) {
    case '1H':
      count = 30;
      intervalMs = 2 * 60 * 1000; // 2 min steps
      volatility = 0.004;
      break;
    case '24H':
      count = 24;
      intervalMs = 3600 * 1000; // 1 hr steps
      volatility = 0.012;
      break;
    case '7D':
      count = 28;
      intervalMs = 6 * 3600 * 1000; // 6 hr steps
      volatility = 0.025;
      break;
    case '1M':
      count = 30;
      intervalMs = 24 * 3600 * 1000; // 1 day steps
      volatility = 0.04;
      break;
    case '1Y':
      count = 52;
      intervalMs = 7 * 24 * 3600 * 1000; // 1 week steps
      volatility = 0.08;
      break;
    case 'ALL':
      count = 60;
      intervalMs = 15 * 24 * 3600 * 1000; // 15 day steps
      volatility = 0.12;
      break;
  }

  let runningPrice = basePrice * (1 - volatility * (count / 2));
  
  for (let i = 0; i < count; i++) {
    const timestamp = now - (count - 1 - i) * intervalMs;
    const dateObj = new Date(timestamp);
    
    // Format timestamp display label
    let timeLabel = '';
    if (tf === '1H') {
      timeLabel = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (tf === '24H') {
      timeLabel = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (tf === '7D') {
      timeLabel = `${dateObj.toLocaleDateString([], { weekday: 'short' })} ${dateObj.getHours()}:00`;
    } else if (tf === '1M') {
      timeLabel = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } else {
      timeLabel = dateObj.toLocaleDateString([], { month: 'short', year: '2-digit' });
    }

    const deltaPercent = (Math.random() - 0.47) * volatility;
    runningPrice = Math.max(0.2, runningPrice * (1 + deltaPercent));
    
    const high = runningPrice * (1 + Math.random() * 0.008);
    const low = runningPrice * (1 - Math.random() * 0.008);
    const volume = Math.floor(250000 + Math.random() * 850000 + runningPrice * 100000);

    points.push({
      time: timeLabel,
      price: parseFloat(runningPrice.toFixed(4)),
      volume,
      high: parseFloat(high.toFixed(4)),
      low: parseFloat(low.toFixed(4)),
      timestamp,
    });
  }

  // Ensure last item matches current base price closely
  if (points.length > 0) {
    points[points.length - 1].price = basePrice;
  }

  return points;
};

// Custom Tooltip for Recharts
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data: PricePoint = payload[0].payload;
    const price = payload[0].value;
    const isUp = payload[0]?.payload?.price >= payload[0]?.payload?.low;

    return (
      <div className="p-3 rounded-lg bg-[#181A20]/95 backdrop-blur-md border border-[#2B2F36] shadow-2xl space-y-1.5 font-mono text-xs z-50">
        <div className="flex items-center justify-between gap-4 border-b border-[#2B2F36] pb-1.5">
          <span className="text-[#848E9C] font-semibold">{label}</span>
          <span className="px-1.5 py-0.5 rounded text-[10px] bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/20">
            ZKC / USD
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-6">
          <span className="text-[#848E9C]">Price:</span>
          <span className="text-sm font-bold text-white">${price.toFixed(4)}</span>
        </div>
        {data.volume && (
          <div className="flex items-center justify-between gap-6 text-[11px]">
            <span className="text-[#848E9C]">Volume:</span>
            <span className="text-cyan-300 font-medium">
              ${(data.volume / 1000).toFixed(1)}k
            </span>
          </div>
        )}
        <div className="flex items-center justify-between gap-6 text-[10px] text-[#848E9C] pt-1 border-t border-[#2B2F36]/60">
          <span>H: ${data.high?.toFixed(4)}</span>
          <span>L: ${data.low?.toFixed(4)}</span>
        </div>
      </div>
    );
  }
  return null;
};

export const PriceChart: React.FC<PriceChartProps> = ({
  title = 'ZeikronCoin (ZKC) Market Trend',
  symbol = 'ZKC',
  currentPrice: initialPrice = 2.45,
  change24h: initialChange = 12.8,
  onPriceUpdate,
}) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('7D');
  const [chartMode, setChartMode] = useState<'area' | 'composed'>('area');
  const [isLive, setIsLive] = useState(true);
  const [price, setPrice] = useState<number>(initialPrice);
  const [lastTickDirection, setLastTickDirection] = useState<'up' | 'down' | null>(null);
  const [chartData, setChartData] = useState<PricePoint[]>(() => generateHistoricalData('7D', initialPrice));

  // Notify parent component of price
  useEffect(() => {
    if (onPriceUpdate) {
      onPriceUpdate(price);
    }
  }, [price, onPriceUpdate]);

  // Regenerate dataset when timeframe changes
  useEffect(() => {
    setChartData(generateHistoricalData(timeframe, price));
  }, [timeframe]);

  // Real-time ticker simulation
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      setChartData((prevData) => {
        if (!prevData || prevData.length === 0) return prevData;
        const lastPoint = prevData[prevData.length - 1];
        
        // Random micro tick delta between -0.3% and +0.35%
        const deltaPercent = (Math.random() - 0.48) * 0.007;
        const newPrice = Math.max(0.1, parseFloat((lastPoint.price * (1 + deltaPercent)).toFixed(4)));
        
        const direction = newPrice >= lastPoint.price ? 'up' : 'down';
        setPrice(newPrice);
        setLastTickDirection(direction);

        // Reset direction highlight after 800ms
        setTimeout(() => setLastTickDirection(null), 800);

        const updatedLastPoint: PricePoint = {
          ...lastPoint,
          price: newPrice,
          high: Math.max(lastPoint.high, newPrice),
          low: Math.min(lastPoint.low, newPrice),
          volume: lastPoint.volume + Math.floor(Math.random() * 1200),
        };

        return [...prevData.slice(0, prevData.length - 1), updatedLastPoint];
      });
    }, 2800);

    return () => clearInterval(interval);
  }, [isLive]);

  // Derived Statistics
  const { minPrice, maxPrice, totalVolume, percentChange } = useMemo(() => {
    if (!chartData || chartData.length === 0) {
      return { minPrice: price, maxPrice: price, totalVolume: 0, percentChange: initialChange };
    }
    const prices = chartData.map((d) => d.price);
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    const totVol = chartData.reduce((acc, curr) => acc + (curr.volume || 0), 0);
    const firstP = chartData[0].price;
    const pct = ((price - firstP) / firstP) * 100;

    return {
      minPrice: minP,
      maxPrice: maxP,
      totalVolume: totVol,
      percentChange: parseFloat(pct.toFixed(2)),
    };
  }, [chartData, price, initialChange]);

  const handleManualRefresh = useCallback(() => {
    setChartData(generateHistoricalData(timeframe, price));
  }, [timeframe, price]);

  const isPositive = percentChange >= 0;

  return (
    <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-xl space-y-4">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#2B2F36] text-cyan-400 border border-[#2B2F36] tracking-wider">
              {symbol} / USDT
            </span>
            <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">{title}</h3>
            
            {/* Live Indicator Badge */}
            <button
              onClick={() => setIsLive(!isLive)}
              className={`flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold transition-all ${
                isLive
                  ? 'bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/30'
                  : 'bg-[#2B2F36] text-[#848E9C] border border-[#2B2F36]'
              }`}
              title="Toggle Live Realtime Ticker"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-[#0ECB81] animate-ping' : 'bg-gray-500'}`} />
              <span>{isLive ? 'LIVE' : 'PAUSED'}</span>
            </button>
          </div>

          <div className="flex items-baseline space-x-3 mt-1.5">
            <span
              className={`text-2xl sm:text-3xl font-bold font-mono transition-colors duration-300 ${
                lastTickDirection === 'up'
                  ? 'text-[#0ECB81]'
                  : lastTickDirection === 'down'
                  ? 'text-[#F6465D]'
                  : 'text-white'
              }`}
            >
              ${price.toFixed(4)}
            </span>

            <span
              className={`text-xs font-bold px-2 py-0.5 rounded font-mono flex items-center space-x-1 ${
                isPositive
                  ? 'bg-[#0ECB81]/10 text-[#0ECB81] border border-[#0ECB81]/20'
                  : 'bg-[#F6465D]/10 text-[#F6465D] border border-[#F6465D]/20'
              }`}
            >
              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              <span>{isPositive ? `+${percentChange}%` : `${percentChange}%`}</span>
            </span>
          </div>
        </div>

        {/* Right Action Bar: Chart View & Timeframes */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex items-center p-0.5 rounded bg-[#0B0E11] border border-[#2B2F36]">
            <button
              onClick={() => setChartMode('area')}
              className={`p-1.5 rounded text-xs transition-colors ${
                chartMode === 'area' ? 'bg-[#2B2F36] text-cyan-400' : 'text-[#848E9C] hover:text-white'
              }`}
              title="Area Trend View"
            >
              <Activity className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setChartMode('composed')}
              className={`p-1.5 rounded text-xs transition-colors ${
                chartMode === 'composed' ? 'bg-[#2B2F36] text-cyan-400' : 'text-[#848E9C] hover:text-white'
              }`}
              title="Price + Volume Overlay View"
            >
              <Layers className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Timeframe Buttons */}
          <div className="flex items-center space-x-1 p-1 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono">
            {(['1H', '24H', '7D', '1M', '1Y', 'ALL'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
                  timeframe === tf
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-sm'
                    : 'text-[#848E9C] hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Manual Refresh */}
          <button
            onClick={handleManualRefresh}
            className="p-1.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-colors"
            title="Refresh Data Points"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Recharts Container */}
      <div className="h-64 sm:h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === 'area' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="zkcGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.35} />
                  <stop offset="90%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#2B2F36" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                stroke="#848E9C"
                fontSize={10}
                tickLine={false}
                axisLine={{ stroke: '#2B2F36' }}
              />
              <YAxis
                domain={['auto', 'auto']}
                stroke="#848E9C"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${val.toFixed(2)}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="price"
                stroke="#06b6d4"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#zkcGradient)"
                isAnimationActive={false}
              />
            </AreaChart>
          ) : (
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="zkcGradientComposed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#2B2F36" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                stroke="#848E9C"
                fontSize={10}
                tickLine={false}
                axisLine={{ stroke: '#2B2F36' }}
              />
              <YAxis
                yAxisId="priceAxis"
                domain={['auto', 'auto']}
                stroke="#848E9C"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${val.toFixed(2)}`}
              />
              <YAxis
                yAxisId="volAxis"
                orientation="right"
                domain={[0, 'auto']}
                hide
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                yAxisId="volAxis"
                dataKey="volume"
                fill="#2B2F36"
                opacity={0.6}
                radius={[2, 2, 0, 0]}
              />
              <Area
                yAxisId="priceAxis"
                type="monotone"
                dataKey="price"
                stroke="#38bdf8"
                strokeWidth={2.5}
                fill="url(#zkcGradientComposed)"
                isAnimationActive={false}
              />
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Bottom Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-[#2B2F36] text-[11px] font-mono text-[#848E9C]">
        <div className="p-2 rounded bg-[#0B0E11] border border-[#2B2F36]">
          <span className="block text-[10px] uppercase">Period Low</span>
          <span className="block font-bold text-white">${minPrice.toFixed(4)}</span>
        </div>
        <div className="p-2 rounded bg-[#0B0E11] border border-[#2B2F36]">
          <span className="block text-[10px] uppercase">Period High</span>
          <span className="block font-bold text-white">${maxPrice.toFixed(4)}</span>
        </div>
        <div className="p-2 rounded bg-[#0B0E11] border border-[#2B2F36]">
          <span className="block text-[10px] uppercase">Period Volume</span>
          <span className="block font-bold text-cyan-400">
            ${(totalVolume / 1000000).toFixed(2)}M
          </span>
        </div>
        <div className="p-2 rounded bg-[#0B0E11] border border-[#2B2F36]">
          <span className="block text-[10px] uppercase">Est. Market Cap</span>
          <span className="block font-bold text-white">
            ${((price * 100000000) / 1000000).toFixed(1)}M
          </span>
        </div>
      </div>
    </div>
  );
};

