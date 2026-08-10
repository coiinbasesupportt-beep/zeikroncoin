import React, { useState, useEffect } from 'react';
import { Bell, Plus, Trash2, CheckCircle2, AlertTriangle, Volume2, VolumeX, ShieldAlert, Sparkles, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export interface PriceAlert {
  id: string;
  targetPrice: number;
  condition: 'ABOVE' | 'BELOW';
  active: boolean;
  triggered: boolean;
  createdAt: string;
  note?: string;
}

interface PriceAlertsProps {
  currentPrice: number;
  symbol?: string;
  onAlertTriggered?: (msg: string) => void;
}

export const PriceAlerts: React.FC<PriceAlertsProps> = ({
  currentPrice,
  symbol = 'ZKC',
  onAlertTriggered,
}) => {
  const [alerts, setAlerts] = useState<PriceAlert[]>(() => {
    try {
      const saved = localStorage.getItem('zeikron_price_alerts');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    // Default initial mock alert
    return [
      {
        id: '1',
        targetPrice: 2.55,
        condition: 'ABOVE',
        active: true,
        triggered: false,
        createdAt: new Date().toLocaleDateString(),
        note: 'Take profit threshold',
      },
      {
        id: '2',
        targetPrice: 2.35,
        condition: 'BELOW',
        active: true,
        triggered: false,
        createdAt: new Date().toLocaleDateString(),
        note: 'Dip buy opportunity',
      },
    ];
  });

  const [targetPriceInput, setTargetPriceInput] = useState<string>('');
  const [conditionInput, setConditionInput] = useState<'ABOVE' | 'BELOW'>('ABOVE');
  const [noteInput, setNoteInput] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'active' | 'triggered'>('active');
  const [lastNotification, setLastNotification] = useState<string | null>(null);

  // Sync with localStorage
  useEffect(() => {
    try {
      localStorage.setItem('zeikron_price_alerts', JSON.stringify(alerts));
    } catch (e) {
      console.error(e);
    }
  }, [alerts]);

  // Play Web Audio API chime on alert
  const playAlertChime = () => {
    if (!soundEnabled) return;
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
      console.log('Audio playback not permitted or unavailable', e);
    }
  };

  // Check price against active alerts whenever currentPrice updates
  useEffect(() => {
    if (!currentPrice) return;

    alerts.forEach((alert) => {
      if (!alert.active || alert.triggered) return;

      const isTriggeredAbove = alert.condition === 'ABOVE' && currentPrice >= alert.targetPrice;
      const isTriggeredBelow = alert.condition === 'BELOW' && currentPrice <= alert.targetPrice;

      if (isTriggeredAbove || isTriggeredBelow) {
        // Mark alert as triggered
        setAlerts((prev) =>
          prev.map((a) => (a.id === alert.id ? { ...a, triggered: true, active: false } : a))
        );

        const condLabel = alert.condition === 'ABOVE' ? 'surpassed' : 'dropped below';
        const msg = `🚨 PRICE ALERT: ${symbol} has ${condLabel} $${alert.targetPrice.toFixed(4)}! Current Price: $${currentPrice.toFixed(4)}`;

        setLastNotification(msg);
        playAlertChime();

        if (onAlertTriggered) {
          onAlertTriggered(msg);
        }
      }
    });
  }, [currentPrice]);

  const handleAddAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(targetPriceInput);
    if (isNaN(val) || val <= 0) return;

    const newAlert: PriceAlert = {
      id: Date.now().toString(),
      targetPrice: parseFloat(val.toFixed(4)),
      condition: conditionInput,
      active: true,
      triggered: false,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      note: noteInput.trim() || undefined,
    };

    setAlerts((prev) => [newAlert, ...prev]);
    setTargetPriceInput('');
    setNoteInput('');
  };

  const handleQuickPercent = (percent: number) => {
    const calc = currentPrice * (1 + percent / 100);
    setTargetPriceInput(calc.toFixed(4));
    setConditionInput(percent >= 0 ? 'ABOVE' : 'BELOW');
  };

  const toggleAlertActive = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, active: !a.active, triggered: false } : a))
    );
  };

  const deleteAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const activeAlerts = alerts.filter((a) => !a.triggered);
  const triggeredAlerts = alerts.filter((a) => a.triggered);

  return (
    <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#2B2F36] pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Real-Time Price Alerts</h3>
            <p className="text-[10px] text-[#848E9C]">Monitor {symbol} target thresholds live</p>
          </div>
        </div>

        {/* Audio Toggle */}
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`p-1.5 rounded-lg border text-xs flex items-center space-x-1.5 transition-all ${
            soundEnabled
              ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
              : 'bg-[#2B2F36] text-[#848E9C] border-[#2B2F36]'
          }`}
          title="Toggle Audio Alarm Chime"
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span className="text-[10px] font-mono">{soundEnabled ? 'Chime ON' : 'Mute'}</span>
        </button>
      </div>

      {/* Trigger Banner (if triggered during session) */}
      {lastNotification && (
        <div className="p-3 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-mono flex items-center justify-between animate-pulse">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{lastNotification}</span>
          </div>
          <button
            onClick={() => setLastNotification(null)}
            className="text-amber-400 hover:text-white font-bold ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* Set Alert Form */}
      <form onSubmit={handleAddAlert} className="space-y-3 p-3 rounded-lg bg-[#0B0E11] border border-[#2B2F36]">
        <span className="block text-[11px] font-bold text-[#848E9C] uppercase tracking-wider">
          Create New Price Trigger
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Condition Dropdown */}
          <select
            value={conditionInput}
            onChange={(e) => setConditionInput(e.target.value as 'ABOVE' | 'BELOW')}
            className="p-2 rounded bg-[#181A20] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
          >
            <option value="ABOVE">Rises Above (≥)</option>
            <option value="BELOW">Drops Below (≤)</option>
          </select>

          {/* Target Price Input */}
          <div className="relative">
            <span className="absolute left-2.5 top-2 text-xs text-[#848E9C] font-mono">$</span>
            <input
              type="number"
              step="0.0001"
              placeholder={`Current: ${currentPrice.toFixed(4)}`}
              value={targetPriceInput}
              onChange={(e) => setTargetPriceInput(e.target.value)}
              className="w-full pl-6 pr-2 py-2 rounded bg-[#181A20] border border-[#2B2F36] text-xs font-mono text-white placeholder-[#848E9C] focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Note Input */}
          <input
            type="text"
            placeholder="Label / Note (optional)"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            className="p-2 rounded bg-[#181A20] border border-[#2B2F36] text-xs font-mono text-white placeholder-[#848E9C] focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Quick percentage adjustment buttons */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
          <div className="flex items-center space-x-1 text-[10px] font-mono text-[#848E9C]">
            <span>Quick Target:</span>
            {[+2, +5, +10, -2, -5, -10].map((pct) => (
              <button
                type="button"
                key={pct}
                onClick={() => handleQuickPercent(pct)}
                className={`px-1.5 py-0.5 rounded border ${
                  pct > 0
                    ? 'bg-[#0ECB81]/10 text-[#0ECB81] border-[#0ECB81]/20 hover:bg-[#0ECB81]/20'
                    : 'bg-[#F6465D]/10 text-[#F6465D] border-[#F6465D]/20 hover:bg-[#F6465D]/20'
                }`}
              >
                {pct > 0 ? `+${pct}%` : `${pct}%`}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={!targetPriceInput}
            className="px-3 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs uppercase tracking-wider flex items-center space-x-1 disabled:opacity-40 transition-all ml-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Set Alert</span>
          </button>
        </div>
      </form>

      {/* Alert Tabs */}
      <div className="flex items-center justify-between text-xs font-mono border-b border-[#2B2F36] pb-2">
        <div className="flex space-x-3">
          <button
            onClick={() => setActiveTab('active')}
            className={`pb-1 font-bold ${
              activeTab === 'active'
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Active ({activeAlerts.length})
          </button>
          <button
            onClick={() => setActiveTab('triggered')}
            className={`pb-1 font-bold ${
              activeTab === 'triggered'
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Triggered History ({triggeredAlerts.length})
          </button>
        </div>
      </div>

      {/* List Display */}
      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
        {activeTab === 'active' ? (
          activeAlerts.length === 0 ? (
            <p className="text-center text-xs text-[#848E9C] py-4 font-mono">No active price alerts set.</p>
          ) : (
            activeAlerts.map((alert) => (
              <div
                key={alert.id}
                className="p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] flex items-center justify-between text-xs font-mono"
              >
                <div className="flex items-center space-x-2.5">
                  <span
                    className={`p-1 rounded text-[10px] font-bold ${
                      alert.condition === 'ABOVE'
                        ? 'bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/30'
                        : 'bg-[#F6465D]/15 text-[#F6465D] border border-[#F6465D]/30'
                    }`}
                  >
                    {alert.condition === 'ABOVE' ? <ArrowUpRight className="w-3 h-3 inline" /> : <ArrowDownRight className="w-3 h-3 inline" />}
                    {alert.condition}
                  </span>
                  <div>
                    <span className="font-bold text-white">${alert.targetPrice.toFixed(4)}</span>
                    {alert.note && <span className="text-[10px] text-[#848E9C] block">{alert.note}</span>}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => toggleAlertActive(alert.id)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                      alert.active
                        ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                        : 'bg-[#2B2F36] text-[#848E9C] border-[#2B2F36]'
                    }`}
                  >
                    {alert.active ? 'Enabled' : 'Paused'}
                  </button>
                  <button
                    onClick={() => deleteAlert(alert.id)}
                    className="p-1 text-[#848E9C] hover:text-[#F6465D] transition-colors"
                    title="Delete Alert"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )
        ) : triggeredAlerts.length === 0 ? (
          <p className="text-center text-xs text-[#848E9C] py-4 font-mono">No triggered alerts yet.</p>
        ) : (
          triggeredAlerts.map((alert) => (
            <div
              key={alert.id}
              className="p-2.5 rounded bg-[#0B0E11]/80 border border-amber-500/30 flex items-center justify-between text-xs font-mono"
            >
              <div className="flex items-center space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold text-amber-300">
                    {alert.condition} ${alert.targetPrice.toFixed(4)}
                  </span>
                  <span className="text-[10px] text-[#848E9C] block">{alert.note || `Set at ${alert.createdAt}`}</span>
                </div>
              </div>

              <button
                onClick={() => deleteAlert(alert.id)}
                className="p-1 text-[#848E9C] hover:text-[#F6465D] transition-colors"
                title="Remove"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
