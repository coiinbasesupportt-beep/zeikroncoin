import React, { useState, useEffect, useMemo } from 'react';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  VolumeX,
  ShieldAlert,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Trash2,
  X,
  Check,
  RotateCcw,
  SlidersHorizontal,
  Info,
  Clock,
  TrendingUp,
  Zap,
  Filter,
} from 'lucide-react';

export interface PriceTarget {
  id: string;
  symbol: string;
  targetPrice: number;
  condition: 'ABOVE' | 'BELOW';
  active: boolean;
  triggered: boolean;
  createdAt: string;
  triggeredAt?: string;
  note?: string;
}

export interface NotificationItem {
  id: string;
  type: 'PRICE_ALERT' | 'TRANSACTION' | 'SECURITY' | 'SYSTEM';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  data?: {
    symbol?: string;
    targetPrice?: number;
    currentPrice?: number;
    condition?: 'ABOVE' | 'BELOW';
    txHash?: string;
  };
}

interface NotificationCenterProps {
  currentPrice: number;
  symbol?: string;
  isOpen?: boolean;
  onClose?: () => void;
  onToastTriggered?: (msg: string, type: 'success' | 'warning' | 'info' | 'error') => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  currentPrice,
  symbol = 'ZKC',
  isOpen,
  onClose,
  onToastTriggered,
}) => {
  const [activeTab, setActiveTab] = useState<'targets' | 'history' | 'settings'>('targets');
  
  // Price targets state
  const [targets, setTargets] = useState<PriceTarget[]>(() => {
    try {
      const saved = localStorage.getItem('zeikron_price_targets');
      if (saved) return JSON.parse(saved);
      const legacy = localStorage.getItem('zeikron_price_alerts');
      if (legacy) {
        const parsed = JSON.parse(legacy);
        return parsed.map((item: any) => ({
          ...item,
          symbol: item.symbol || 'ZKC',
        }));
      }
    } catch (e) {
      console.error(e);
    }
    // Default initial price targets
    return [
      {
        id: '1',
        symbol: 'ZKC',
        targetPrice: 2.65,
        condition: 'ABOVE',
        active: true,
        triggered: false,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        note: 'Take profit threshold (+8.1%)',
      },
      {
        id: '2',
        symbol: 'ZKC',
        targetPrice: 2.30,
        condition: 'BELOW',
        active: true,
        triggered: false,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        note: 'Dip buy target (-6.1%)',
      },
    ];
  });

  // Notification History state
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem('zeikron_notifications_history');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: 'n-1',
        type: 'SYSTEM',
        title: 'ZeikronCoin Price Monitor Active',
        message: 'Real-time WebSocket & API price target checking enabled for ZKC.',
        isRead: false,
        createdAt: new Date(Date.now() - 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      {
        id: 'n-2',
        type: 'SECURITY',
        title: 'Web3 Wallet Connected',
        message: 'Sepolia Testnet contract session initiated successfully.',
        isRead: true,
        createdAt: new Date(Date.now() - 7200000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  // Form Inputs
  const [targetPriceInput, setTargetPriceInput] = useState<string>('');
  const [conditionInput, setConditionInput] = useState<'ABOVE' | 'BELOW'>('ABOVE');
  const [noteInput, setNoteInput] = useState<string>('');
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  const [browserNotifsEnabled, setBrowserNotifsEnabled] = useState<boolean>(false);
  const [filterType, setFilterType] = useState<string>('ALL');

  // Sync state to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('zeikron_price_targets', JSON.stringify(targets));
    } catch (e) {
      console.error(e);
    }
  }, [targets]);

  useEffect(() => {
    try {
      localStorage.setItem('zeikron_notifications_history', JSON.stringify(notifications));
    } catch (e) {
      console.error(e);
    }
  }, [notifications]);

  // Audio Chime Generator via Web Audio API
  const playAlertChime = () => {
    if (!audioEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
      osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.15); // E6 note

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.log('Audio playback not allowed or failed', e);
    }
  };

  // Browser Native Push Notification
  const triggerBrowserNotification = (title: string, body: string) => {
    if (browserNotifsEnabled && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/src/assets/images/zeikron_logo_1786318513707.jpg',
        });
      } catch (e) {
        console.error('Browser notification error:', e);
      }
    }
  };

  // REAL-TIME PRICE TARGET MONITORING
  useEffect(() => {
    if (!currentPrice || currentPrice <= 0) return;

    targets.forEach((target) => {
      if (!target.active || target.triggered) return;

      const hitAbove = target.condition === 'ABOVE' && currentPrice >= target.targetPrice;
      const hitBelow = target.condition === 'BELOW' && currentPrice <= target.targetPrice;

      if (hitAbove || hitBelow) {
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        // 1. Mark target as triggered
        setTargets((prev) =>
          prev.map((t) => (t.id === target.id ? { ...t, triggered: true, active: false, triggeredAt: timeStr } : t))
        );

        const condLabel = target.condition === 'ABOVE' ? 'surpassed target (≥)' : 'dropped below target (≤)';
        const toastTitle = `🚨 ${symbol} Price Target Hit!`;
        const toastMsg = `${symbol} ${condLabel} $${target.targetPrice.toFixed(4)}! Current Price: $${currentPrice.toFixed(4)}`;

        // 2. Append new notification to log
        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          type: 'PRICE_ALERT',
          title: toastTitle,
          message: toastMsg,
          isRead: false,
          createdAt: timeStr,
          data: {
            symbol,
            targetPrice: target.targetPrice,
            currentPrice,
            condition: target.condition,
          },
        };

        setNotifications((prev) => [newNotif, ...prev]);

        // 3. Audio Chime
        playAlertChime();

        // 4. Browser push
        triggerBrowserNotification(toastTitle, toastMsg);

        // 5. Toast System Callback
        if (onToastTriggered) {
          onToastTriggered(toastMsg, 'warning');
        }
      }
    });
  }, [currentPrice, targets]);

  // Request browser notification permission
  const handleToggleBrowserNotifs = async () => {
    if (!('Notification' in window)) {
      alert('Browser notifications are not supported in this browser.');
      return;
    }
    if (Notification.permission === 'granted') {
      setBrowserNotifsEnabled(!browserNotifsEnabled);
    } else if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setBrowserNotifsEnabled(true);
      }
    }
  };

  // Add Target
  const handleAddTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(targetPriceInput);
    if (isNaN(val) || val <= 0) return;

    const newTarget: PriceTarget = {
      id: Date.now().toString(),
      symbol,
      targetPrice: parseFloat(val.toFixed(4)),
      condition: conditionInput,
      active: true,
      triggered: false,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      note: noteInput.trim() || undefined,
    };

    setTargets((prev) => [newTarget, ...prev]);
    setTargetPriceInput('');
    setNoteInput('');

    if (onToastTriggered) {
      onToastTriggered(`Price target set for ${symbol} at $${newTarget.targetPrice.toFixed(4)}`, 'info');
    }
  };

  // Quick percent set
  const handleQuickPercent = (pct: number) => {
    const calc = currentPrice * (1 + pct / 100);
    setTargetPriceInput(calc.toFixed(4));
    setConditionInput(pct >= 0 ? 'ABOVE' : 'BELOW');
  };

  // Simulate price hit for testing real-time notifications
  const handleSimulateHit = (target: PriceTarget) => {
    const simulatedPrice = target.condition === 'ABOVE' ? target.targetPrice + 0.02 : target.targetPrice - 0.02;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setTargets((prev) =>
      prev.map((t) => (t.id === target.id ? { ...t, triggered: true, active: false, triggeredAt: timeStr } : t))
    );

    const toastMsg = `⚡ [SIMULATED] ${symbol} target $${target.targetPrice.toFixed(4)} hit! Simulated Price: $${simulatedPrice.toFixed(4)}`;

    const newNotif: NotificationItem = {
      id: `notif-sim-${Date.now()}`,
      type: 'PRICE_ALERT',
      title: `🚨 ${symbol} Target Hit (Test Mode)`,
      message: toastMsg,
      isRead: false,
      createdAt: timeStr,
      data: {
        symbol,
        targetPrice: target.targetPrice,
        currentPrice: simulatedPrice,
        condition: target.condition,
      },
    };

    setNotifications((prev) => [newNotif, ...prev]);
    playAlertChime();

    if (onToastTriggered) {
      onToastTriggered(toastMsg, 'warning');
    }
  };

  const toggleTargetActive = (id: string) => {
    setTargets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, active: !t.active, triggered: false } : t))
    );
  };

  const deleteTarget = (id: string) => {
    setTargets((prev) => prev.filter((t) => t.id !== id));
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    if (onToastTriggered) onToastTriggered('All notifications marked as read', 'success');
  };

  const clearHistory = () => {
    setNotifications([]);
    if (onToastTriggered) onToastTriggered('Notification history cleared', 'info');
  };

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);
  const activeTargets = useMemo(() => targets.filter((t) => !t.triggered), [targets]);
  const triggeredTargets = useMemo(() => targets.filter((t) => t.triggered), [targets]);

  const filteredNotifications = useMemo(() => {
    if (filterType === 'ALL') return notifications;
    return notifications.filter((n) => n.type === filterType);
  }, [notifications, filterType]);

  const content = (
    <div className="space-y-4 font-sans text-[#EAECEF]">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#2B2F36]">
        <div className="flex items-center space-x-2.5">
          <div className="relative w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#F6465D] text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wide">
              Real-Time Price & Alert Center
            </h3>
            <p className="text-[11px] text-[#848E9C] font-mono">
              Live {symbol} price: <span className="text-cyan-400 font-bold">${currentPrice.toFixed(4)}</span>
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between bg-[#0B0E11] p-1 rounded-lg border border-[#2B2F36] text-xs font-mono">
        <button
          onClick={() => setActiveTab('targets')}
          className={`flex-1 py-1.5 rounded-md font-bold transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'targets'
              ? 'bg-cyan-500 text-black shadow-md'
              : 'text-[#848E9C] hover:text-white'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Targets ({activeTargets.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-1.5 rounded-md font-bold transition-all flex items-center justify-center space-x-1.5 relative ${
            activeTab === 'history'
              ? 'bg-cyan-500 text-black shadow-md'
              : 'text-[#848E9C] hover:text-white'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Alert Log</span>
          {unreadCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-[#F6465D] inline-block ml-0.5" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex-1 py-1.5 rounded-md font-bold transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'settings'
              ? 'bg-cyan-500 text-black shadow-md'
              : 'text-[#848E9C] hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Settings</span>
        </button>
      </div>

      {/* TAB 1: PRICE TARGETS MANAGER */}
      {activeTab === 'targets' && (
        <div className="space-y-4">
          {/* Create Target Form */}
          <form onSubmit={handleAddTarget} className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B2F36] space-y-3 font-mono">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
                <Plus className="w-3.5 h-3.5 text-cyan-400" />
                <span>Set New {symbol} Target</span>
              </span>
              <span className="text-[10px] text-[#848E9C]">Auto-notifies on price hit</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* Condition */}
              <select
                value={conditionInput}
                onChange={(e) => setConditionInput(e.target.value as 'ABOVE' | 'BELOW')}
                className="p-2 rounded-lg bg-[#181A20] border border-[#2B2F36] text-xs font-bold text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="ABOVE">Rises Above (≥)</option>
                <option value="BELOW">Drops Below (≤)</option>
              </select>

              {/* Price input */}
              <div className="relative">
                <span className="absolute left-2.5 top-2 text-xs text-[#848E9C]">$</span>
                <input
                  type="number"
                  step="0.0001"
                  placeholder={`Current: ${currentPrice.toFixed(4)}`}
                  value={targetPriceInput}
                  onChange={(e) => setTargetPriceInput(e.target.value)}
                  className="w-full pl-6 pr-2 py-2 rounded-lg bg-[#181A20] border border-[#2B2F36] text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-cyan-500 font-bold"
                />
              </div>

              {/* Note / Label */}
              <input
                type="text"
                placeholder="Note / Label (optional)"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                className="p-2 rounded-lg bg-[#181A20] border border-[#2B2F36] text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#2B2F36]/60">
              <div className="flex items-center space-x-1 text-[10px]">
                <span className="text-[#848E9C]">Presets:</span>
                {[+2, +5, +10, -2, -5, -10].map((pct) => (
                  <button
                    type="button"
                    key={pct}
                    onClick={() => handleQuickPercent(pct)}
                    className={`px-1.5 py-0.5 rounded border font-bold transition-all ${
                      pct > 0
                        ? 'bg-[#0ECB81]/10 text-[#0ECB81] border-[#0ECB81]/30 hover:bg-[#0ECB81]/20'
                        : 'bg-[#F6465D]/10 text-[#F6465D] border-[#F6465D]/30 hover:bg-[#F6465D]/20'
                    }`}
                  >
                    {pct > 0 ? `+${pct}%` : `${pct}%`}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={!targetPriceInput}
                className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5 disabled:opacity-40 transition-all shadow-md shadow-cyan-500/10 ml-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Save Target</span>
              </button>
            </div>
          </form>

          {/* Target List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-[#848E9C] px-1">
              <span>Active Targets ({activeTargets.length})</span>
              <span>Triggered History ({triggeredTargets.length})</span>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {activeTargets.length === 0 ? (
                <div className="p-6 text-center rounded-xl bg-[#0B0E11] border border-[#2B2F36] space-y-1 font-mono">
                  <p className="text-xs text-[#848E9C]">No active price targets set.</p>
                  <p className="text-[10px] text-[#848E9C]/80">
                    Use the form above to add a target price and receive instant alerts.
                  </p>
                </div>
              ) : (
                activeTargets.map((target) => {
                  const diff = ((target.targetPrice - currentPrice) / currentPrice) * 100;
                  return (
                    <div
                      key={target.id}
                      className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B2F36] hover:border-cyan-500/40 transition-all space-y-2 font-mono text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border flex items-center space-x-1 ${
                              target.condition === 'ABOVE'
                                ? 'bg-[#0ECB81]/15 text-[#0ECB81] border-[#0ECB81]/30'
                                : 'bg-[#F6465D]/15 text-[#F6465D] border-[#F6465D]/30'
                            }`}
                          >
                            {target.condition === 'ABOVE' ? (
                              <ArrowUpRight className="w-3 h-3 inline" />
                            ) : (
                              <ArrowDownRight className="w-3 h-3 inline" />
                            )}
                            <span>{target.condition}</span>
                          </span>

                          <div>
                            <span className="font-bold text-white text-sm">
                              ${target.targetPrice.toFixed(4)}
                            </span>
                            <span className="text-[10px] text-[#848E9C] block">
                              {target.note || `Distance: ${diff >= 0 ? `+${diff.toFixed(2)}%` : `${diff.toFixed(2)}%`}`}
                            </span>
                          </div>
                        </div>

                        {/* Control Actions */}
                        <div className="flex items-center space-x-1.5">
                          <button
                            onClick={() => handleSimulateHit(target)}
                            className="px-2 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 text-[10px] font-bold transition-all flex items-center space-x-1"
                            title="Test trigger notification now"
                          >
                            <Zap className="w-3 h-3" />
                            <span className="hidden sm:inline">Test Hit</span>
                          </button>

                          <button
                            onClick={() => toggleTargetActive(target.id)}
                            className={`px-2 py-1 rounded text-[10px] font-bold border transition-colors ${
                              target.active
                                ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30'
                                : 'bg-[#2B2F36] text-[#848E9C] border-[#2B2F36]'
                            }`}
                          >
                            {target.active ? 'Active' : 'Paused'}
                          </button>

                          <button
                            onClick={() => deleteTarget(target.id)}
                            className="p-1 text-[#848E9C] hover:text-[#F6465D] transition-colors"
                            title="Delete target"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Distance Visual Meter Bar */}
                      <div className="w-full bg-[#181A20] h-1.5 rounded-full overflow-hidden border border-[#2B2F36]">
                        <div
                          className={`h-full transition-all duration-500 ${
                            target.condition === 'ABOVE' ? 'bg-[#0ECB81]' : 'bg-[#F6465D]'
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(
                                10,
                                target.condition === 'ABOVE'
                                  ? (currentPrice / target.targetPrice) * 100
                                  : (target.targetPrice / currentPrice) * 100
                              )
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })
              )}

              {/* Triggered History */}
              {triggeredTargets.length > 0 && (
                <div className="pt-2 space-y-1.5">
                  <span className="text-[10px] font-bold text-[#848E9C] uppercase tracking-wider block">
                    Triggered Price Alerts ({triggeredTargets.length})
                  </span>
                  {triggeredTargets.map((t) => (
                    <div
                      key={t.id}
                      className="p-2.5 rounded-lg bg-[#0B0E11]/80 border border-amber-500/30 text-xs font-mono flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-2">
                        <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                        <div>
                          <span className="font-bold text-amber-300">
                            {t.condition} ${t.targetPrice.toFixed(4)}
                          </span>
                          <span className="text-[10px] text-[#848E9C] block">
                            Hit at {t.triggeredAt || 'Session'}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => deleteTarget(t.id)}
                        className="p-1 text-[#848E9C] hover:text-[#F6465D]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: NOTIFICATION LOG HISTORY */}
      {activeTab === 'history' && (
        <div className="space-y-3">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono">
            {/* Filter by type */}
            <div className="flex items-center space-x-1.5">
              <Filter className="w-3.5 h-3.5 text-[#848E9C]" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-[#181A20] text-white border border-[#2B2F36] px-2 py-1 rounded text-xs focus:outline-none focus:border-cyan-500"
              >
                <option value="ALL">All Alerts</option>
                <option value="PRICE_ALERT">Price Targets</option>
                <option value="TRANSACTION">Transactions</option>
                <option value="SECURITY">Security & Auth</option>
                <option value="SYSTEM">System</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={markAllRead}
                disabled={unreadCount === 0}
                className="px-2 py-1 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 text-[10px] font-bold disabled:opacity-40 transition-colors"
              >
                Mark Read
              </button>
              <button
                onClick={clearHistory}
                disabled={notifications.length === 0}
                className="px-2 py-1 rounded bg-[#F6465D]/10 border border-[#F6465D]/30 text-[#F6465D] hover:bg-[#F6465D]/20 text-[10px] font-bold disabled:opacity-40 transition-colors"
              >
                Clear Log
              </button>
            </div>
          </div>

          {/* List */}
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-xs text-[#848E9C] font-mono">
                No notification history found.
              </div>
            ) : (
              filteredNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() =>
                    setNotifications((prev) =>
                      prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item))
                    )
                  }
                  className={`p-3 rounded-xl border text-xs font-mono transition-all cursor-pointer space-y-1 ${
                    n.isRead
                      ? 'bg-[#0B0E11] border-[#2B2F36] text-[#848E9C]'
                      : 'bg-[#181A20] border-cyan-500/40 text-white shadow-md shadow-cyan-500/5'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          n.type === 'PRICE_ALERT'
                            ? 'bg-amber-400 animate-pulse'
                            : n.type === 'TRANSACTION'
                            ? 'bg-[#0ECB81]'
                            : 'bg-cyan-400'
                        }`}
                      />
                      <span className="font-bold text-white">{n.title}</span>
                    </div>
                    <span className="text-[10px] text-[#848E9C]">{n.createdAt}</span>
                  </div>

                  <p className="text-xs leading-relaxed text-[#EAECEF] pl-4">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ALERT & NOTIFICATION SETTINGS */}
      {activeTab === 'settings' && (
        <div className="space-y-3 font-mono text-xs">
          <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B2F36] space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-xs">
              Alert Channels & Audio Preferences
            </h4>

            {/* Audio Chime Toggle */}
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#181A20] border border-[#2B2F36]">
              <div className="flex items-center space-x-2.5">
                <div className="w-7 h-7 rounded bg-amber-500/10 text-amber-400 flex items-center justify-center">
                  {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </div>
                <div>
                  <span className="font-bold text-white block">Audio Synthesizer Chime</span>
                  <span className="text-[10px] text-[#848E9C]">Play sound effect when target price is hit</span>
                </div>
              </div>

              <button
                onClick={() => setAudioEnabled(!audioEnabled)}
                className={`px-3 py-1 rounded-lg font-bold border transition-colors ${
                  audioEnabled
                    ? 'bg-cyan-500 text-black border-cyan-400'
                    : 'bg-[#2B2F36] text-[#848E9C] border-[#2B2F36]'
                }`}
              >
                {audioEnabled ? 'ENABLED' : 'MUTED'}
              </button>
            </div>

            {/* Browser Push Notification Toggle */}
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#181A20] border border-[#2B2F36]">
              <div className="flex items-center space-x-2.5">
                <div className="w-7 h-7 rounded bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-white block">Desktop Browser Push</span>
                  <span className="text-[10px] text-[#848E9C]">Send native desktop OS alerts</span>
                </div>
              </div>

              <button
                onClick={handleToggleBrowserNotifs}
                className={`px-3 py-1 rounded-lg font-bold border transition-colors ${
                  browserNotifsEnabled
                    ? 'bg-cyan-500 text-black border-cyan-400'
                    : 'bg-[#2B2F36] text-[#848E9C] border-[#2B2F36]'
                }`}
              >
                {browserNotifsEnabled ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>

            {/* Test Chime Button */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={playAlertChime}
                className="px-3 py-1.5 rounded-lg bg-[#2B2F36] hover:bg-[#343942] text-cyan-400 border border-cyan-500/30 text-xs font-bold transition-all flex items-center space-x-1.5"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Test Chime Sound</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Render either as Modal or Inline component depending on isOpen prop
  if (isOpen !== undefined) {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
        <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl p-5 max-w-lg w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-xl">
      {content}
    </div>
  );
};
