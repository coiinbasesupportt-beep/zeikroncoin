import React, { useState, useEffect } from 'react';
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Server,
  Zap,
  Globe,
  Clock,
  ShieldCheck,
  RefreshCw,
  BarChart3,
  Layers,
} from 'lucide-react';

interface ServiceStatus {
  id: string;
  name: string;
  group: string;
  status: 'OPERATIONAL' | 'DEGRADED' | 'OUTAGE';
  uptime: string;
  latencyMs: number;
  description: string;
}

interface Incident {
  id: string;
  title: string;
  status: string;
  severity: string;
  createdAt: string;
  resolvedAt: string;
  impact: string;
}

export const SystemStatusPage: React.FC = () => {
  const [overallStatus, setOverallStatus] = useState<string>('OPERATIONAL');
  const [uptime, setUptime] = useState<string>('99.98%');
  const [services, setServices] = useState<ServiceStatus[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState<string>(new Date().toLocaleTimeString());

  const fetchStatus = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/system/status');
      if (res.ok) {
        const data = await res.json();
        setOverallStatus(data.overallStatus || 'OPERATIONAL');
        setUptime(data.systemUptime || '99.98%');
        setServices(data.services || []);
        setIncidents(data.incidents || []);
        setLastRefreshed(new Date().toLocaleTimeString());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000); // 30s auto refresh
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0E11] text-[#EAECEF] py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Main Status Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#2B2F36] pb-6 gap-4">
          <div>
            <div className="flex items-center space-x-3 mb-1">
              <Activity className="w-8 h-8 text-cyan-400" />
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                Zeikron Ecosystem System Status
              </h1>
            </div>
            <p className="text-sm text-[#848E9C]">
              Real-time operational health, RPC latency, and service availability metrics across global nodes.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-xs font-mono text-[#848E9C]">Last updated: {lastRefreshed}</span>
            <button
              onClick={fetchStatus}
              className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 transition-all"
              title="Refresh status"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Global Health Status Banner */}
        <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between shadow-xl">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7 text-[#0ECB81]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">All Systems Operational</h2>
              <p className="text-xs text-[#848E9C]">
                All core smart contract RPC gateways, validator nodes, and API engines are operating normally.
              </p>
            </div>
          </div>
          <div className="hidden sm:block text-right">
            <span className="text-2xl font-extrabold font-mono text-[#0ECB81]">{uptime}</span>
            <span className="block text-[10px] font-mono text-[#848E9C] uppercase">30-Day Avg Uptime</span>
          </div>
        </div>

        {/* Services Health Grid */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
            <Server className="w-4 h-4 text-cyan-400" />
            <span>Core Infrastructure Services</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="p-4 rounded-xl bg-[#181A20] border border-[#2B2F36] hover:border-cyan-500/40 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono text-[#848E9C] uppercase">{svc.group}</span>
                    <span className="px-2 py-0.5 rounded bg-[#0ECB81]/15 text-[#0ECB81] text-[10px] font-mono font-bold flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0ECB81] animate-ping" />
                      <span>{svc.status}</span>
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white">{svc.name}</h4>
                  <p className="text-xs text-[#848E9C] mt-1">{svc.description}</p>
                </div>

                <div className="pt-3 border-t border-[#2B2F36] flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center space-x-1 text-cyan-400">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Latency: {svc.latencyMs} ms</span>
                  </div>
                  <div className="text-[#848E9C]">
                    <span>Uptime: {svc.uptime}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Incident History & Maintenance Log */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>Incident & Maintenance Log</span>
          </h3>

          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl divide-y divide-[#2B2F36] overflow-hidden">
            {incidents.map((inc) => (
              <div key={inc.id} className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 text-[10px] font-mono font-bold uppercase">
                      {inc.status}
                    </span>
                    <h4 className="text-sm font-bold text-white">{inc.title}</h4>
                  </div>
                  <span className="text-xs font-mono text-[#848E9C]">
                    {new Date(inc.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-[#848E9C]">{inc.impact}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
