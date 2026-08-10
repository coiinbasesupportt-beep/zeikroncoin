import React, { useState, useEffect, useMemo } from 'react';
import {
  Coins,
  Lock,
  Unlock,
  TrendingUp,
  Sparkles,
  Calculator,
  ShieldCheck,
  Zap,
  Clock,
  ArrowRight,
  Gift,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  ChevronRight,
  Flame,
  Info,
  DollarSign,
  PlusCircle,
  Percent,
} from 'lucide-react';

export interface StakingPool {
  id: string;
  name: string;
  lockDays: number;
  apr: number;
  minStake: number;
  badge?: string;
  description: string;
}

export interface UserStakePosition {
  id: string;
  userId: string;
  poolId: string;
  poolName: string;
  stakedAmount: number;
  apr: number;
  lockDays: number;
  earnedRewards: number;
  stakedAt: string;
  unlocksAt: string;
  status: 'ACTIVE' | 'UNSTAKED' | 'CLAIMED';
}

interface StakingWidgetProps {
  onSuccessTransaction?: () => void;
  zkcPriceUsd?: number;
}

export const StakingWidget: React.FC<StakingWidgetProps> = ({
  onSuccessTransaction,
  zkcPriceUsd = 2.45,
}) => {
  const [pools, setPools] = useState<StakingPool[]>([]);
  const [activeStakes, setActiveStakes] = useState<UserStakePosition[]>([]);
  const [availableZkc, setAvailableZkc] = useState<number>(0);
  const [totalStaked, setTotalStaked] = useState<number>(0);
  const [totalRewards, setTotalRewards] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Form State
  const [selectedPoolId, setSelectedPoolId] = useState<string>('pool_30');
  const [stakeAmount, setStakeAmount] = useState<string>('100');
  const [isStaking, setIsStaking] = useState<boolean>(false);

  // Action feedback states
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [processingActionId, setProcessingActionId] = useState<string | null>(null);

  const fetchStakingOverview = async () => {
    setRefreshing(true);
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/staking/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setPools(data.pools || []);
        setActiveStakes(data.activeStakes || []);
        setAvailableZkc(data.availableBalance || 0);
        setTotalStaked(data.totalStaked || 0);
        setTotalRewards(data.totalRewards || 0);
      }
    } catch (err) {
      console.error('Failed to load staking overview:', err);
    } finally {
      setLoading(false);
      setTimeout(() => setRefreshing(false), 500);
    }
  };

  useEffect(() => {
    fetchStakingOverview();

    // Auto-update rewards timer tick every 10 seconds
    const interval = setInterval(() => {
      setActiveStakes((prev) =>
        prev.map((s) => {
          const dailyRate = (s.stakedAmount * (s.apr / 100)) / 365;
          const tickRewards = dailyRate / (24 * 360); // 10s tick increment
          return {
            ...s,
            earnedRewards: +(s.earnedRewards + tickRewards).toFixed(5),
          };
        })
      );
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const selectedPool = useMemo(() => {
    return pools.find((p) => p.id === selectedPoolId) || pools[0];
  }, [pools, selectedPoolId]);

  // Projected yields calculation
  const numericStakeAmount = parseFloat(stakeAmount) || 0;
  const yearlyRewardEstimate = selectedPool ? (numericStakeAmount * selectedPool.apr) / 100 : 0;
  const monthlyRewardEstimate = yearlyRewardEstimate / 12;
  const dailyRewardEstimate = yearlyRewardEstimate / 365;

  const handlePercentageClick = (percentage: number) => {
    const calculated = (availableZkc * percentage) / 100;
    setStakeAmount(calculated > 0 ? calculated.toFixed(1) : '0');
  };

  // Submit new stake
  const handleExecuteStake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPool) return;

    if (numericStakeAmount <= 0) {
      setActionMessage({ type: 'error', text: 'Please enter a valid positive stake amount.' });
      return;
    }

    if (numericStakeAmount < selectedPool.minStake) {
      setActionMessage({
        type: 'error',
        text: `Minimum stake for ${selectedPool.name} is ${selectedPool.minStake} ZKC.`,
      });
      return;
    }

    if (numericStakeAmount > availableZkc) {
      setActionMessage({
        type: 'error',
        text: `Insufficient ZKC balance. Available: ${availableZkc.toLocaleString()} ZKC.`,
      });
      return;
    }

    setIsStaking(true);
    setActionMessage(null);

    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/staking/stake', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          poolId: selectedPool.id,
          amount: numericStakeAmount,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setActionMessage({
          type: 'success',
          text: `Locked ${numericStakeAmount} ZKC into ${selectedPool.name} at ${selectedPool.apr}% APR!`,
        });
        setStakeAmount('100');
        fetchStakingOverview();
        if (onSuccessTransaction) onSuccessTransaction();
      } else {
        setActionMessage({ type: 'error', text: data.error || 'Failed to process stake transaction.' });
      }
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || 'Network error executing stake.' });
    } finally {
      setIsStaking(false);
    }
  };

  // Claim accumulated rewards
  const handleClaimRewards = async (stakeId: string) => {
    setProcessingActionId(stakeId);
    setActionMessage(null);

    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/staking/claim', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ stakeId }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setActionMessage({
          type: 'success',
          text: `Claimed ${data.claimedAmount} ZKC rewards to wallet!`,
        });
        fetchStakingOverview();
        if (onSuccessTransaction) onSuccessTransaction();
      } else {
        setActionMessage({ type: 'error', text: data.error || 'Failed to claim rewards.' });
      }
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || 'Error claiming rewards.' });
    } finally {
      setProcessingActionId(null);
    }
  };

  // Unstake position
  const handleUnstake = async (stakeId: string) => {
    setProcessingActionId(stakeId);
    setActionMessage(null);

    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/staking/unstake', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ stakeId }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setActionMessage({
          type: 'success',
          text: `Unstaked position! Returned ${data.totalPayout.toFixed(2)} ZKC.`,
        });
        fetchStakingOverview();
        if (onSuccessTransaction) onSuccessTransaction();
      } else {
        setActionMessage({ type: 'error', text: data.error || 'Failed to unstake position.' });
      }
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || 'Error unstaking position.' });
    } finally {
      setProcessingActionId(null);
    }
  };

  return (
    <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-xl space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2B2F36] pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-500 flex items-center justify-center text-black font-bold shadow-lg shadow-cyan-500/10">
            <Coins className="w-5 h-5 fill-black" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">ZeikronCoin (ZKC) Staking Vaults</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                Up to 38.5% APR
              </span>
            </div>
            <p className="text-xs text-[#848E9C]">Lock ZKC tokens to earn passive compound yield & governance voting power</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={fetchStakingOverview}
            disabled={refreshing}
            className="p-2 rounded-lg bg-[#0B0E11] border border-[#2B2F36] text-[#848E9C] hover:text-white transition-all text-xs font-mono flex items-center space-x-1.5"
            title="Refresh Staking Vault Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-cyan-400' : ''}`} />
            <span className="hidden sm:inline">Sync Vaults</span>
          </button>
        </div>
      </div>

      {/* Action Notification Toast */}
      {actionMessage && (
        <div
          className={`p-3 rounded-lg border text-xs font-mono flex items-center justify-between animate-fade-in ${
            actionMessage.type === 'success'
              ? 'bg-[#0ECB81]/15 text-[#0ECB81] border-[#0ECB81]/30'
              : 'bg-[#F6465D]/15 text-[#F6465D] border-[#F6465D]/30'
          }`}
        >
          <div className="flex items-center space-x-2">
            {actionMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{actionMessage.text}</span>
          </div>
          <button onClick={() => setActionMessage(null)} className="text-xs hover:opacity-80">
            ✕
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
        <div className="p-3.5 rounded-lg bg-[#0B0E11] border border-[#2B2F36] space-y-1">
          <span className="text-[10px] text-[#848E9C] uppercase block">Available ZKC Balance</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-lg font-bold text-white">
              {availableZkc.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-xs text-cyan-400 font-bold">ZKC</span>
          </div>
          <span className="text-[10px] text-[#848E9C] block">
            ≈ ${(availableZkc * zkcPriceUsd).toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
          </span>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0B0E11] border border-[#2B2F36] space-y-1">
          <span className="text-[10px] text-[#848E9C] uppercase block">Total Staked Value</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-lg font-bold text-emerald-400">
              {totalStaked.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-xs text-emerald-400 font-bold">ZKC</span>
          </div>
          <span className="text-[10px] text-[#848E9C] block">
            ≈ ${(totalStaked * zkcPriceUsd).toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
          </span>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0B0E11] border border-[#2B2F36] space-y-1">
          <span className="text-[10px] text-[#848E9C] uppercase block">Accumulated Staking Rewards</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-lg font-bold text-amber-400">
              +{totalRewards.toFixed(4)}
            </span>
            <span className="text-xs text-amber-400 font-bold">ZKC</span>
          </div>
          <span className="text-[10px] text-[#848E9C] block">
            ≈ +${(totalRewards * zkcPriceUsd).toFixed(2)} USD
          </span>
        </div>
      </div>

      {/* Main Grid: Staking Pool Selector & Calculator Form */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Left Column: Pool Cards (3 cols) */}
        <div className="lg:col-span-3 space-y-3">
          <h4 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider font-mono">
            1. Select Staking Vault Duration
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pools.map((pool) => {
              const isSelected = selectedPoolId === pool.id;

              return (
                <div
                  key={pool.id}
                  onClick={() => setSelectedPoolId(pool.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer relative space-y-3 ${
                    isSelected
                      ? 'bg-[#1a232e] border-cyan-500 shadow-xl shadow-cyan-500/10 scale-[1.02]'
                      : 'bg-[#0B0E11] border-[#2B2F36] hover:border-[#3b404b]'
                  }`}
                >
                  {/* Badge */}
                  {pool.badge && (
                    <span
                      className={`absolute top-3 right-3 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider font-mono ${
                        pool.apr >= 30
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : pool.apr >= 20
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      }`}
                    >
                      {pool.badge}
                    </span>
                  )}

                  <div className="space-y-1">
                    <span className="text-xs font-bold text-white block font-mono">{pool.name}</span>
                    <p className="text-[11px] text-[#848E9C] leading-snug">{pool.description}</p>
                  </div>

                  {/* APR & Duration */}
                  <div className="flex items-center justify-between border-t border-[#2B2F36] pt-2.5 font-mono">
                    <div>
                      <span className="text-[10px] text-[#848E9C] uppercase block">Yield Rate</span>
                      <span className="text-base font-bold text-cyan-400">{pool.apr}% APR</span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-[#848E9C] uppercase block">Lock Term</span>
                      <span className="text-xs font-bold text-white flex items-center justify-end space-x-1">
                        <Clock className="w-3 h-3 text-[#848E9C]" />
                        <span>{pool.lockDays === 0 ? 'No Lock' : `${pool.lockDays} Days`}</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Stake Execution Form & Yield Projections (2 cols) */}
        <div className="lg:col-span-2 p-4 rounded-xl bg-[#0B0E11] border border-[#2B2F36] space-y-4 font-mono">
          <div className="flex items-center justify-between border-b border-[#2B2F36] pb-2.5">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              2. Enter Stake Amount
            </h4>
            <span className="text-[10px] text-cyan-400 font-bold">
              {selectedPool ? `${selectedPool.apr}% APR` : ''}
            </span>
          </div>

          <form onSubmit={handleExecuteStake} className="space-y-3">
            {/* Amount Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[#848E9C]">
                <span>Amount (ZKC)</span>
                <span>Available: {availableZkc.toLocaleString()} ZKC</span>
              </div>

              <div className="relative">
                <input
                  type="number"
                  step="any"
                  placeholder="0.00"
                  value={stakeAmount}
                  onChange={(e) => setStakeAmount(e.target.value)}
                  className="w-full pl-3 pr-14 py-2 rounded-lg bg-[#181A20] border border-[#2B2F36] text-sm text-white font-bold focus:outline-none focus:border-cyan-500"
                />
                <span className="absolute right-3 top-2.5 text-xs text-cyan-400 font-bold">ZKC</span>
              </div>
            </div>

            {/* Quick Percentage Selector */}
            <div className="grid grid-cols-4 gap-1.5 text-[10px]">
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handlePercentageClick(pct)}
                  className="py-1 rounded bg-[#181A20] border border-[#2B2F36] text-[#848E9C] hover:text-white hover:border-cyan-500/40 transition-colors font-bold"
                >
                  {pct === 100 ? 'MAX' : `${pct}%`}
                </button>
              ))}
            </div>

            {/* Live Yield Estimate Preview Box */}
            <div className="p-3 rounded-lg bg-[#181A20] border border-[#2B2F36] space-y-1.5 text-xs">
              <div className="flex justify-between text-[10px] text-[#848E9C]">
                <span>Estimated Daily Yield:</span>
                <span className="text-emerald-400 font-bold">+{dailyRewardEstimate.toFixed(4)} ZKC</span>
              </div>
              <div className="flex justify-between text-[10px] text-[#848E9C]">
                <span>Estimated Monthly Yield:</span>
                <span className="text-emerald-400 font-bold">+{monthlyRewardEstimate.toFixed(2)} ZKC</span>
              </div>
              <div className="flex justify-between text-[10px] text-[#848E9C] border-t border-[#2B2F36] pt-1 mt-1">
                <span className="font-bold text-white">Estimated Annual Yield:</span>
                <span className="text-amber-400 font-bold">+{yearlyRewardEstimate.toFixed(2)} ZKC</span>
              </div>
            </div>

            {/* Submit Stake Button */}
            <button
              type="submit"
              disabled={isStaking || numericStakeAmount <= 0}
              className="w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-lg shadow-cyan-500/10 disabled:opacity-40"
            >
              {isStaking ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-black" />
                  <span>Locking Tokens...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Confirm & Stake {numericStakeAmount > 0 ? `${numericStakeAmount} ZKC` : ''}</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Active Staking Positions Section */}
      <div className="space-y-3 pt-2 border-t border-[#2B2F36]">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
            <Lock className="w-4 h-4 text-cyan-400" />
            <span>My Active Staked Positions ({activeStakes.length})</span>
          </h4>
          <span className="text-[10px] text-[#848E9C] font-mono">Real-time compound interest updates</span>
        </div>

        {activeStakes.length === 0 ? (
          <div className="p-8 text-center bg-[#0B0E11] rounded-xl border border-[#2B2F36] space-y-2 font-mono">
            <Coins className="w-8 h-8 mx-auto text-[#848E9C]" />
            <p className="text-xs font-bold text-white">No active staked positions</p>
            <p className="text-[10px] text-[#848E9C]">
              Select a vault pool above and stake ZKC to start accumulating yield automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-3 font-mono">
            {activeStakes.map((stake) => {
              const now = Date.now();
              const start = new Date(stake.stakedAt).getTime();
              const end = new Date(stake.unlocksAt).getTime();
              const totalDuration = Math.max(1, end - start);
              const elapsed = Math.max(0, now - start);
              const progressPct = stake.lockDays === 0 ? 100 : Math.min(100, (elapsed / totalDuration) * 100);
              const isLocked = now < end && stake.lockDays > 0;

              return (
                <div
                  key={stake.id}
                  className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B2F36] hover:border-cyan-500/30 transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2B2F36] pb-2.5">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold text-xs">
                        {stake.apr}%
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block">{stake.poolName}</span>
                        <span className="text-[10px] text-[#848E9C]">
                          Staked on {new Date(stake.stakedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 text-xs">
                      <div>
                        <span className="text-[10px] text-[#848E9C] uppercase block">Principal</span>
                        <span className="font-bold text-white">{stake.stakedAmount} ZKC</span>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-[#848E9C] uppercase block">Yield Progress</span>
                        <span className="font-bold text-amber-400">+{stake.earnedRewards.toFixed(4)} ZKC</span>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar & Unlock Date */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-[#848E9C]">
                      <span>Lock Term Progress ({progressPct.toFixed(0)}%)</span>
                      <span>
                        {isLocked
                          ? `Unlocks ${new Date(stake.unlocksAt).toLocaleDateString()}`
                          : 'Unlocked & Flexible'}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#181A20] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500 rounded-full"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-end space-x-2 pt-1">
                    {/* Claim Button */}
                    <button
                      onClick={() => handleClaimRewards(stake.id)}
                      disabled={processingActionId === stake.id || stake.earnedRewards <= 0}
                      className="px-3 py-1.5 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-bold text-xs flex items-center space-x-1 transition-all disabled:opacity-40"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      <span>Claim +{stake.earnedRewards.toFixed(2)} ZKC</span>
                    </button>

                    {/* Unstake Button */}
                    <button
                      onClick={() => handleUnstake(stake.id)}
                      disabled={processingActionId === stake.id}
                      className={`px-3 py-1.5 rounded border text-xs font-bold flex items-center space-x-1 transition-all ${
                        isLocked
                          ? 'bg-[#F6465D]/10 hover:bg-[#F6465D]/20 text-[#F6465D] border-[#F6465D]/30'
                          : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      }`}
                      title={isLocked ? '5% Early Unstake Fee Applies' : 'Instant Unstake Available'}
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>{isLocked ? 'Early Unstake' : 'Unstake All'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
