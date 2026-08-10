import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  Search,
  Filter,
  Download,
  RefreshCw,
  Lock,
  UserCheck,
  ArrowRightLeft,
  Key,
  Calendar,
  Clock,
  Globe,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';

interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  ipAddress: string;
  userAgent: string;
  details: string;
  createdAt: string;
}

export const AuditLogPage: React.FC = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchAuditLogs = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch(`/api/system/audit-logs?category=${selectedCategory}&search=${encodeURIComponent(searchQuery)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setLogs(data.auditLogs || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [selectedCategory]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchAuditLogs();
  };

  const exportToJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `zeikron_audit_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setToastMsg('Audit logs exported to JSON successfully!');
    setTimeout(() => setToastMsg(null), 3000);
  };

  const exportToCsv = () => {
    if (logs.length === 0) return;
    const headers = ['ID', 'Action', 'IP Address', 'Details', 'Timestamp'];
    const rows = logs.map((l) => [l.id, l.action, l.ipAddress, `"${l.details.replace(/"/g, '""')}"`, l.createdAt]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `zeikron_audit_logs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    setToastMsg('Audit logs exported to CSV successfully!');
    setTimeout(() => setToastMsg(null), 3000);
  };

  const getActionBadge = (action: string) => {
    if (action.includes('REGISTER') || action.includes('LOGIN')) {
      return (
        <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[10px] font-mono font-bold flex items-center space-x-1">
          <UserCheck className="w-3 h-3" />
          <span>AUTH</span>
        </span>
      );
    }
    if (action.includes('PASSWORD') || action.includes('2FA') || action.includes('KYC')) {
      return (
        <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/30 text-[10px] font-mono font-bold flex items-center space-x-1">
          <Lock className="w-3 h-3" />
          <span>SECURITY</span>
        </span>
      );
    }
    if (action.includes('TRANSFER') || action.includes('SEND') || action.includes('WITHDRAW') || action.includes('DEPOSIT')) {
      return (
        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold flex items-center space-x-1">
          <ArrowRightLeft className="w-3 h-3" />
          <span>TRANSFER</span>
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-[10px] font-mono font-bold flex items-center space-x-1">
        <ShieldCheck className="w-3 h-3" />
        <span>SYSTEM</span>
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#0B0E11] text-[#EAECEF] py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#2B2F36] pb-6 gap-4">
          <div>
            <div className="flex items-center space-x-3 mb-1">
              <ShieldCheck className="w-8 h-8 text-cyan-400" />
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                Security & System Audit Trail
              </h1>
            </div>
            <p className="text-sm text-[#848E9C]">
              Immutable audit history tracking all authentication, withdrawals, identity updates, and system operations.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={exportToCsv}
              className="px-3.5 py-2 rounded-xl bg-[#181A20] border border-[#2B2F36] text-white hover:border-cyan-500/50 text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-2"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={exportToJson}
              className="px-3.5 py-2 rounded-xl bg-[#181A20] border border-[#2B2F36] text-white hover:border-cyan-500/50 text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-2"
            >
              <Download className="w-4 h-4 text-cyan-400" />
              <span>Export JSON</span>
            </button>
            <button
              onClick={fetchAuditLogs}
              className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 transition-all"
              title="Refresh logs"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Toast alert */}
        {toastMsg && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-semibold animate-fade-in">
            {toastMsg}
          </div>
        )}

        {/* Filters & Search */}
        <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto">
            <span className="text-xs font-mono text-[#848E9C] uppercase mr-2">Category:</span>
            {['ALL', 'AUTH', 'TRANSACTION', 'SECURITY', 'ADMIN'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                  selectedCategory === cat
                    ? 'bg-cyan-500 text-black font-bold'
                    : 'bg-[#0B0E11] text-[#848E9C] hover:text-white border border-[#2B2F36]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearch} className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#848E9C] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search action or IP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
            />
          </form>
        </div>

        {/* Logs Table */}
        <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#0B0E11] border-b border-[#2B2F36] text-[#848E9C] font-mono uppercase text-[11px]">
                <tr>
                  <th className="p-4">Type</th>
                  <th className="p-4">Action Event</th>
                  <th className="p-4">Details</th>
                  <th className="p-4">IP Address</th>
                  <th className="p-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B2F36]/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[#848E9C]">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-cyan-400" />
                      <span>Loading audit trail events...</span>
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[#848E9C]">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2 text-[#2B2F36]" />
                      <span>No audit events match your current filter.</span>
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#2B2F36]/30 transition-colors">
                      <td className="p-4">{getActionBadge(log.action)}</td>
                      <td className="p-4 font-mono font-bold text-white">{log.action}</td>
                      <td className="p-4 text-white/90 max-w-md truncate">{log.details}</td>
                      <td className="p-4 font-mono text-[#848E9C] flex items-center space-x-1.5">
                        <Globe className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{log.ipAddress}</span>
                      </td>
                      <td className="p-4 font-mono text-[#848E9C] whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
