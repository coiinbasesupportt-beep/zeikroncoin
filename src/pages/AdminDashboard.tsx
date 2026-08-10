import React, { useState, useEffect } from 'react';
import { StatCard } from '../components/StatCard';
import { Toast } from '../components/Toast';
import { AuditLog, Withdrawal } from '../types';
import {
  Shield,
  Users,
  CheckCircle,
  XCircle,
  Coins,
  PauseCircle,
  PlayCircle,
  FileText,
  Lock,
  Search,
  PlusCircle,
  Activity,
  ShieldCheck,
  BadgeCheck,
  CreditCard,
  CheckCircle2,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [activeAdminTab, setActiveAdminTab] = useState<'kpis' | 'users' | 'withdrawals' | 'contract' | 'audit'>('kpis');

  const [kpis, setKpis] = useState<any>({});
  const [contractState, setContractState] = useState<any>({});
  const [users, setUsers] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const [mintAddress, setMintAddress] = useState('');
  const [mintAmount, setMintAmount] = useState('10000');

  const [userSearch, setUserSearch] = useState('');

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const getToken = () => localStorage.getItem('zeikron_access_token');


  const fetchDashboardData = async () => {
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        const data = await res.json();
        setKpis(data.kpis);
        setContractState(data.contractState);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchWithdrawals = async () => {
    try {
      const res = await fetch('/api/admin/withdrawals', {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        const data = await res.json();
        setWithdrawals(data.withdrawals);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await fetch('/api/admin/audit-logs', {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.auditLogs);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchUsers();
    fetchWithdrawals();
    fetchAuditLogs();
  }, []);

  const handleUpdateUserStatus = async (userId: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setToastType('success');
        setToastMessage(`User status changed to ${status}`);
        await fetchUsers();
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Failed to update status.');
    }
  };

  const handleApproveWithdrawal = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/withdrawals/${id}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        setToastType('success');
        setToastMessage('Withdrawal approved & broadcasted!');
        await fetchWithdrawals();
        await fetchDashboardData();
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Failed to approve withdrawal.');
    }
  };

  const handleRejectWithdrawal = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/withdrawals/${id}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ reason: 'Flagged by automated risk assessment' }),
      });
      if (res.ok) {
        setToastType('success');
        setToastMessage('Withdrawal rejected and refunded.');
        await fetchWithdrawals();
        await fetchDashboardData();
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Failed to reject withdrawal.');
    }
  };

  const handleMintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/contract/mint', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          recipientAddress: mintAddress,
          amount: parseFloat(mintAmount),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setToastType('success');
        setToastMessage(data.message);
        setContractState(data.contractState);
        setMintAddress('');
        await fetchDashboardData();
      } else {
        setToastType('error');
        setToastMessage(data.error || 'Mint failed.');
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Network error.');
    }
  };

  const handleTogglePause = async () => {
    try {
      const res = await fetch('/api/admin/contract/pause', {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      if (res.ok) {
        setToastType('success');
        setToastMessage(data.message);
        setContractState(data.contractState);
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Failed to toggle contract pause.');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.fullName.toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.wallet?.address && u.wallet.address.toLowerCase().includes(userSearch.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage(null)} />
      )}

      {/* Admin Panel Header */}
      <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded bg-[#2B2F36] text-amber-400 border border-[#2B2F36] flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Zeikron Administration Panel</h1>
            <p className="text-xs text-[#848E9C]">Platform Management, User Governance, & Smart Contract Owner Controls</p>
          </div>
        </div>

        {/* Sub-tab Switcher */}
        <div className="flex items-center space-x-1 p-1 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono">
          <button
            onClick={() => setActiveAdminTab('kpis')}
            className={`px-3 py-1 rounded font-bold transition-all uppercase tracking-wider ${
              activeAdminTab === 'kpis' ? 'bg-cyan-500 text-black' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveAdminTab('users')}
            className={`px-3 py-1 rounded font-bold transition-all uppercase tracking-wider ${
              activeAdminTab === 'users' ? 'bg-cyan-500 text-black' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Users ({users.length})
          </button>
          <button
            onClick={() => setActiveAdminTab('withdrawals')}
            className={`px-3 py-1 rounded font-bold transition-all uppercase tracking-wider ${
              activeAdminTab === 'withdrawals' ? 'bg-cyan-500 text-black' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Withdrawals Queue ({kpis.pendingWithdrawals || 0})
          </button>
          <button
            onClick={() => setActiveAdminTab('contract')}
            className={`px-3 py-1 rounded font-bold transition-all uppercase tracking-wider ${
              activeAdminTab === 'contract' ? 'bg-cyan-500 text-black' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Smart Contract
          </button>
          <button
            onClick={() => setActiveAdminTab('audit')}
            className={`px-3 py-1 rounded font-bold transition-all uppercase tracking-wider ${
              activeAdminTab === 'audit' ? 'bg-cyan-500 text-black' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Audit Logs
          </button>
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeAdminTab === 'kpis' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard title="Total Registered Users" value={kpis.totalUsers || 0} icon={Users} iconBg="bg-[#2B2F36] text-blue-400 border-[#2B2F36]" />
            <StatCard title="Pending Withdrawals" value={kpis.pendingWithdrawals || 0} icon={Activity} iconBg="bg-[#2B2F36] text-amber-400 border-[#2B2F36]" />
            <StatCard title="Open Support Tickets" value={kpis.openTickets || 0} icon={FileText} iconBg="bg-[#2B2F36] text-indigo-400 border-[#2B2F36]" />
            <StatCard title="Total ZKC Circulating" value={`${(kpis.totalZkcDistributed || 0).toLocaleString()} ZKC`} icon={Coins} iconBg="bg-[#2B2F36] text-cyan-400 border-[#2B2F36]" />
          </div>

          <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
            <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">Smart Contract Quick Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
              <div className="p-3 rounded bg-[#0B0E11] border border-[#2B2F36]">
                <span className="text-[#848E9C] block mb-1">Contract Address:</span>
                <span className="text-cyan-400 font-bold truncate block">{contractState.ownerAddress}</span>
              </div>
              <div className="p-3 rounded bg-[#0B0E11] border border-[#2B2F36]">
                <span className="text-[#848E9C] block mb-1">Total Minted Supply:</span>
                <span className="text-white font-bold block">{contractState.totalSupply?.toLocaleString()} ZKC</span>
              </div>
              <div className="p-3 rounded bg-[#0B0E11] border border-[#2B2F36]">
                <span className="text-[#848E9C] block mb-1">Emergency Pause State:</span>
                <span className={contractState.paused ? 'text-[#F6465D] font-bold' : 'text-[#0ECB81] font-bold'}>
                  {contractState.paused ? 'PAUSED (TRANSFERS BLOCKED)' : 'ACTIVE (NORMAL)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USER MANAGEMENT TAB */}
      {activeAdminTab === 'users' && (
        <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">Platform User Accounts</h3>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#848E9C] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search user, email, address..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#EAECEF]">
              <thead className="bg-[#0B0E11] text-[#848E9C] uppercase tracking-widest font-semibold text-[10px] border-b border-[#2B2F36]">
                <tr>
                  <th className="p-2.5">User</th>
                  <th className="p-2.5">Role</th>
                  <th className="p-2.5">ZKC Balance</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Wallet Address</th>
                  <th className="p-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B2F36]">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#2B2F36]/50">
                    <td className="p-2.5">
                      <span className="block font-bold text-white">{u.fullName}</span>
                      <span className="block text-[10px] text-[#848E9C]">{u.email}</span>
                    </td>
                    <td className="p-2.5 font-semibold text-amber-400 font-mono">{u.role}</td>
                    <td className="p-2.5 font-mono font-bold text-cyan-400">
                      {u.wallet?.zkcBalance?.toLocaleString() || 0} ZKC
                    </td>
                    <td className="p-2.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.status === 'ACTIVE'
                            ? 'bg-[#0ECB81]/10 text-[#0ECB81] border border-[#0ECB81]/20'
                            : 'bg-[#F6465D]/10 text-[#F6465D] border border-[#F6465D]/20'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="p-2.5 font-mono text-[#848E9C]">
                      {u.wallet?.address ? `${u.wallet.address.substring(0, 8)}...` : 'None'}
                    </td>
                    <td className="p-2.5 space-x-2">
                      {u.status === 'ACTIVE' ? (
                        <button
                          onClick={() => handleUpdateUserStatus(u.id, 'FROZEN')}
                          className="px-2 py-1 rounded bg-[#F6465D]/20 text-[#F6465D] hover:bg-[#F6465D]/30 text-[10px] font-bold uppercase tracking-wider"
                        >
                          Freeze
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateUserStatus(u.id, 'ACTIVE')}
                          className="px-2 py-1 rounded bg-[#0ECB81]/20 text-[#0ECB81] hover:bg-[#0ECB81]/30 text-[10px] font-bold uppercase tracking-wider"
                        >
                          Unfreeze
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* WITHDRAWALS APPROVAL QUEUE TAB */}
      {activeAdminTab === 'withdrawals' && (
        <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
          <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">Pending Withdrawal Approvals</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#EAECEF]">
              <thead className="bg-[#0B0E11] text-[#848E9C] uppercase tracking-widest font-semibold text-[10px] border-b border-[#2B2F36]">
                <tr>
                  <th className="p-2.5">User</th>
                  <th className="p-2.5">Destination Address</th>
                  <th className="p-2.5">Amount</th>
                  <th className="p-2.5">Fee</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B2F36]">
                {withdrawals.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-[#848E9C]">
                      No withdrawal requests pending approval.
                    </td>
                  </tr>
                ) : (
                  withdrawals.map((w) => (
                    <tr key={w.id} className="hover:bg-[#2B2F36]/50">
                      <td className="p-2.5">
                        <span className="block font-bold text-white">{w.userFullName}</span>
                        <span className="block text-[10px] text-[#848E9C]">{w.userEmail}</span>
                      </td>
                      <td className="p-2.5 font-mono text-cyan-400">{w.walletAddress}</td>
                      <td className="p-2.5 font-mono font-bold text-white">{w.amount} {w.currency}</td>
                      <td className="p-2.5 font-mono text-[#848E9C]">{w.fee} {w.currency}</td>
                      <td className="p-2.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            w.status === 'COMPLETED'
                              ? 'bg-[#0ECB81]/10 text-[#0ECB81] border border-[#0ECB81]/20'
                              : w.status === 'PENDING'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-[#F6465D]/10 text-[#F6465D] border border-[#F6465D]/20'
                          }`}
                        >
                          {w.status}
                        </span>
                      </td>
                      <td className="p-2.5 space-x-2">
                        {w.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleApproveWithdrawal(w.id)}
                              className="px-2.5 py-1 rounded bg-[#0ECB81]/20 text-[#0ECB81] hover:bg-[#0ECB81]/30 text-[10px] font-bold uppercase tracking-wider"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectWithdrawal(w.id)}
                              className="px-2.5 py-1 rounded bg-[#F6465D]/20 text-[#F6465D] hover:bg-[#F6465D]/30 text-[10px] font-bold uppercase tracking-wider"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SMART CONTRACT CONTROL TAB */}
      {activeAdminTab === 'contract' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mint Tokens */}
          <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
            <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider flex items-center space-x-2">
              <PlusCircle className="w-4 h-4 text-cyan-400" />
              <span>Mint ZeikronCoin (Owner Key)</span>
            </h3>

            <form onSubmit={handleMintSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Target Address</label>
                <input
                  type="text"
                  required
                  placeholder="0x..."
                  value={mintAddress}
                  onChange={(e) => setMintAddress(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Amount to Mint</label>
                <input
                  type="number"
                  required
                  value={mintAmount}
                  onChange={(e) => setMintAmount(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded font-bold text-xs uppercase tracking-wider text-black bg-cyan-500 hover:bg-cyan-400 transition-all shadow-md"
              >
                Execute Smart Contract Mint
              </button>
            </form>
          </div>

          {/* Circuit Breaker Pause */}
          <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
            <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider flex items-center space-x-2">
              <Lock className="w-4 h-4 text-amber-400" />
              <span>Emergency Circuit Breaker</span>
            </h3>

            <p className="text-xs text-[#848E9C] leading-relaxed">
              Pausing the ZeikronCoin smart contract immediately halts all token transfers, sends, and withdrawals across the blockchain network.
            </p>

            <div className="p-3.5 rounded bg-[#0B0E11] border border-[#2B2F36] flex items-center justify-between">
              <div>
                <span className="block text-xs font-bold text-white">Current Circuit State:</span>
                <span className={contractState.paused ? 'text-[#F6465D] font-bold text-xs' : 'text-[#0ECB81] font-bold text-xs'}>
                  {contractState.paused ? 'PAUSED' : 'ACTIVE & UNPAUSED'}
                </span>
              </div>

              <button
                onClick={handleTogglePause}
                className={`px-3.5 py-2 rounded text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 ${
                  contractState.paused ? 'bg-[#0ECB81] hover:bg-emerald-500 text-black' : 'bg-[#F6465D] hover:bg-rose-500'
                }`}
              >
                {contractState.paused ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
                <span>{contractState.paused ? 'Unpause Contract' : 'Pause Contract'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AUDIT LOGS TAB */}
      {activeAdminTab === 'audit' && (
        <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
          <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">Immutable Platform Audit Trail</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#EAECEF]">
              <thead className="bg-[#0B0E11] text-[#848E9C] uppercase tracking-widest font-semibold text-[10px] border-b border-[#2B2F36]">
                <tr>
                  <th className="p-2.5">Action</th>
                  <th className="p-2.5">IP Address</th>
                  <th className="p-2.5">Details</th>
                  <th className="p-2.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B2F36]">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#2B2F36]/50 font-mono">
                    <td className="p-2.5 font-bold text-amber-400">{log.action}</td>
                    <td className="p-2.5 text-[#848E9C]">{log.ipAddress}</td>
                    <td className="p-2.5 text-[#EAECEF]">{log.details}</td>
                    <td className="p-2.5 text-[#848E9C]">{new Date(log.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
