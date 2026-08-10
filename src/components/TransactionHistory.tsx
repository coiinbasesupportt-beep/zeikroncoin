import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Search,
  ExternalLink,
  Copy,
  Check,
  Filter,
  Download,
  Repeat,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  ShieldCheck,
  X,
  Calendar,
  DollarSign,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';
import { Transaction } from '../types';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onRefresh?: () => void;
  walletAddress?: string;
  isRefreshing?: boolean;
  onOpenExportReportModal?: () => void;
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  transactions = [],
  onRefresh,
  walletAddress,
  isRefreshing = false,
  onOpenExportReportModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [currencyFilter, setCurrencyFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [dateRange, setDateRange] = useState<'ALL' | '24H' | '7D' | '30D' | '90D' | 'CUSTOM'>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [minAmount, setMinAmount] = useState<string>('');
  const [maxAmount, setMaxAmount] = useState<string>('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);

  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 8;

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm,
    typeFilter,
    currencyFilter,
    statusFilter,
    dateRange,
    startDate,
    endDate,
    minAmount,
    maxAmount,
  ]);

  const handleCopyHash = (hash: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setTypeFilter('ALL');
    setCurrencyFilter('ALL');
    setStatusFilter('ALL');
    setDateRange('ALL');
    setStartDate('');
    setEndDate('');
    setMinAmount('');
    setMaxAmount('');
  };

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    typeFilter !== 'ALL' ||
    currencyFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    dateRange !== 'ALL' ||
    minAmount.trim() !== '' ||
    maxAmount.trim() !== '';

  // Filtered transactions calculation
  const filteredTransactions = useMemo(() => {
    const now = Date.now();

    return transactions.filter((tx) => {
      // Type match
      if (typeFilter !== 'ALL' && tx.type !== typeFilter) return false;

      // Currency match
      if (currencyFilter !== 'ALL' && tx.currency.toUpperCase() !== currencyFilter.toUpperCase()) {
        return false;
      }

      // Status match
      if (statusFilter !== 'ALL' && tx.status !== statusFilter) return false;

      // Date Range Match
      const txTime = new Date(tx.createdAt).getTime();
      if (dateRange === '24H' && txTime < now - 24 * 3600 * 1000) return false;
      if (dateRange === '7D' && txTime < now - 7 * 24 * 3600 * 1000) return false;
      if (dateRange === '30D' && txTime < now - 30 * 24 * 3600 * 1000) return false;
      if (dateRange === '90D' && txTime < now - 90 * 24 * 3600 * 1000) return false;

      if (dateRange === 'CUSTOM') {
        if (startDate) {
          const startMs = new Date(startDate).getTime();
          if (!isNaN(startMs) && txTime < startMs) return false;
        }
        if (endDate) {
          const endMs = new Date(`${endDate}T23:59:59`).getTime();
          if (!isNaN(endMs) && txTime > endMs) return false;
        }
      }

      // Amount Range Match
      const parsedMin = parseFloat(minAmount);
      if (!isNaN(parsedMin) && tx.amount < parsedMin) return false;

      const parsedMax = parseFloat(maxAmount);
      if (!isNaN(parsedMax) && tx.amount > parsedMax) return false;

      // Search match (Hash, Address, Type, Currency, Amount, Notes)
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const matchesHash = tx.txHash?.toLowerCase().includes(query);
        const matchesType = tx.type.toLowerCase().includes(query);
        const matchesCurrency = tx.currency.toLowerCase().includes(query);
        const matchesFrom = tx.fromAddress?.toLowerCase().includes(query);
        const matchesTo = tx.toAddress?.toLowerCase().includes(query);
        const matchesAmount = tx.amount.toString().includes(query);
        const matchesNotes = tx.metadata?.toLowerCase().includes(query);

        return (
          matchesHash ||
          matchesType ||
          matchesCurrency ||
          matchesFrom ||
          matchesTo ||
          matchesAmount ||
          matchesNotes
        );
      }

      return true;
    });
  }, [
    transactions,
    searchTerm,
    typeFilter,
    currencyFilter,
    statusFilter,
    dateRange,
    startDate,
    endDate,
    minAmount,
    maxAmount,
  ]);

  // Paginated output
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage) || 1;
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTransactions.slice(start, start + itemsPerPage);
  }, [filteredTransactions, currentPage]);

  // Derived Summary Totals
  const { totalInflow, totalOutflow, completedCount } = useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    let completed = 0;

    transactions.forEach((tx) => {
      if (tx.status === 'COMPLETED') {
        completed++;
        if (tx.type === 'DEPOSIT' || tx.type === 'TRANSFER_RECEIVE' || tx.type === 'STAKING_REWARD') {
          inflow += tx.amount;
        } else if (tx.type === 'WITHDRAWAL' || tx.type === 'TRANSFER_SEND') {
          outflow += tx.amount;
        }
      }
    });

    return { totalInflow: inflow, totalOutflow: outflow, completedCount: completed };
  }, [transactions]);

  // Export CSV
  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) return;

    const headers = ['ID,Type,Currency,Amount,Fee,Status,TxHash,FromAddress,ToAddress,CreatedAt'];
    const rows = filteredTransactions.map((t) =>
      [
        t.id,
        t.type,
        t.currency,
        t.amount,
        t.fee || 0,
        t.status,
        t.txHash || '',
        t.fromAddress || '',
        t.toAddress || '',
        t.createdAt,
      ].join(',')
    );

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `zeikron_tx_history_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Icon mapping helper
  const renderTypeBadge = (type: Transaction['type']) => {
    switch (type) {
      case 'DEPOSIT':
      case 'TRANSFER_RECEIVE':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/30">
            <ArrowDownLeft className="w-3 h-3" />
            <span>{type === 'DEPOSIT' ? 'Deposit' : 'Received'}</span>
          </span>
        );
      case 'WITHDRAWAL':
      case 'TRANSFER_SEND':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#F6465D]/15 text-[#F6465D] border border-[#F6465D]/30">
            <ArrowUpRight className="w-3 h-3" />
            <span>{type === 'WITHDRAWAL' ? 'Withdraw' : 'Sent'}</span>
          </span>
        );
      case 'SWAP':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/15 text-purple-400 border border-purple-500/30">
            <Repeat className="w-3 h-3" />
            <span>Swap</span>
          </span>
        );
      case 'STAKING_REWARD':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <Sparkles className="w-3 h-3" />
            <span>Reward</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#2B2F36] text-white">
            {type}
          </span>
        );
    }
  };

  // Status badge helper
  const renderStatusBadge = (status: Transaction['status']) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#0ECB81]/10 text-[#0ECB81] border border-[#0ECB81]/20">
            <CheckCircle2 className="w-3 h-3" />
            <span>Completed</span>
          </span>
        );
      case 'PENDING':
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse">
            <Clock className="w-3 h-3" />
            <span>{status}</span>
          </span>
        );
      case 'FAILED':
      case 'REJECTED':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#F6465D]/10 text-[#F6465D] border border-[#F6465D]/20">
            <XCircle className="w-3 h-3" />
            <span>{status}</span>
          </span>
        );
      default:
        return <span className="text-xs font-mono">{status}</span>;
    }
  };

  return (
    <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-xl space-y-4">
      {/* Top Header & Action Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#2B2F36] pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Blockchain Transaction History</h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/20">
              {transactions.length} Records
            </span>
          </div>
          <p className="text-xs text-[#848E9C]">Real-time ledger updates for EVM Sepolia & Zeikron mainnet addresses</p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Refresh Button */}
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-2 rounded bg-[#0B0E11] border border-[#2B2F36] text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-all flex items-center space-x-1.5 text-xs font-mono disabled:opacity-50"
              title="Sync latest on-chain transactions"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
              <span className="hidden sm:inline">Sync</span>
            </button>
          )}

          {/* Full PDF & CSV Tax Report Modal Trigger */}
          {onOpenExportReportModal && (
            <button
              onClick={onOpenExportReportModal}
              className="p-2 rounded bg-[#0B0E11] border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 transition-all flex items-center space-x-1.5 text-xs font-mono font-bold"
              title="Open PDF & CSV Tax & Accounting Export Generator"
            >
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span>Tax Report (PDF/CSV)</span>
            </button>
          )}

          {/* Quick CSV Export */}
          <button
            onClick={handleExportCSV}
            disabled={filteredTransactions.length === 0}
            className="p-2 rounded bg-[#0B0E11] border border-[#2B2F36] text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-all flex items-center space-x-1.5 text-xs font-mono disabled:opacity-40"
            title="Download quick CSV report"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
        <div className="p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] flex items-center justify-between">
          <span className="text-[#848E9C] text-[10px] uppercase">Completed Tx</span>
          <span className="font-bold text-white">{completedCount}</span>
        </div>
        <div className="p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] flex items-center justify-between">
          <span className="text-[#848E9C] text-[10px] uppercase">Total Inflow</span>
          <span className="font-bold text-[#0ECB81]">+{totalInflow.toLocaleString()} Units</span>
        </div>
        <div className="p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] col-span-2 sm:col-span-1 flex items-center justify-between">
          <span className="text-[#848E9C] text-[10px] uppercase">Total Outflow</span>
          <span className="font-bold text-[#F6465D]">-{totalOutflow.toLocaleString()} Units</span>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="space-y-3 p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B2F36] font-mono">
        {/* Main Row: Search + Quick Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#848E9C] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by TX hash (e.g. 0x...), address, amount, or notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-lg bg-[#181A20] border border-[#2B2F36] text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-cyan-500 transition-colors"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 text-[#848E9C] hover:text-white"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Select Dropdowns */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Date Range Selector */}
            <div className="relative flex items-center">
              <Calendar className="w-3.5 h-3.5 text-cyan-400 absolute left-2.5 pointer-events-none" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as any)}
                className="pl-8 pr-2.5 py-1.5 rounded-lg bg-[#181A20] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500 font-bold"
              >
                <option value="ALL">All Time</option>
                <option value="24H">Past 24 Hours</option>
                <option value="7D">Past 7 Days</option>
                <option value="30D">Past 30 Days</option>
                <option value="90D">Past 90 Days</option>
                <option value="CUSTOM">Custom Date Range</option>
              </select>
            </div>

            {/* Type Filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[#181A20] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Types</option>
              <option value="DEPOSIT">Deposits</option>
              <option value="WITHDRAWAL">Withdrawals</option>
              <option value="TRANSFER_SEND">Sent</option>
              <option value="TRANSFER_RECEIVE">Received</option>
              <option value="SWAP">Swaps</option>
              <option value="STAKING_REWARD">Staking Rewards</option>
            </select>

            {/* Currency Filter */}
            <select
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[#181A20] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Currencies</option>
              <option value="ZKC">ZKC</option>
              <option value="ETH">ETH</option>
              <option value="USDT">USDT</option>
              <option value="BTC">BTC</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[#181A20] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="COMPLETED">Completed</option>
              <option value="PENDING">Pending</option>
              <option value="PROCESSING">Processing</option>
              <option value="FAILED">Failed</option>
            </select>

            {/* Toggle Advanced Amount/Date Filters */}
            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`p-1.5 rounded-lg border flex items-center space-x-1 transition-all ${
                showAdvancedFilters || minAmount || maxAmount || dateRange === 'CUSTOM'
                  ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/40 font-bold'
                  : 'bg-[#181A20] text-[#848E9C] border-[#2B2F36] hover:text-white'
              }`}
              title="Toggle Min/Max Amount & Custom Date Filters"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Amount & Range</span>
            </button>

            {/* Reset Filters Button */}
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="p-1.5 rounded-lg bg-[#F6465D]/10 hover:bg-[#F6465D]/20 border border-[#F6465D]/30 text-[#F6465D] transition-colors flex items-center space-x-1"
                title="Reset all search filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Advanced Filters: Amount Range & Custom Date Pickers */}
        {(showAdvancedFilters || dateRange === 'CUSTOM' || minAmount || maxAmount) && (
          <div className="p-3 rounded-lg bg-[#181A20] border border-[#2B2F36] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2 text-xs animate-fade-in">
            {/* Min Amount */}
            <div className="space-y-1">
              <label className="text-[10px] text-[#848E9C] uppercase block font-bold">Min Amount</label>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  placeholder="Min (e.g. 10)"
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Max Amount */}
            <div className="space-y-1">
              <label className="text-[10px] text-[#848E9C] uppercase block font-bold">Max Amount</label>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  placeholder="Max (e.g. 5000)"
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Start Date */}
            <div className="space-y-1">
              <label className="text-[10px] text-[#848E9C] uppercase block font-bold">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (dateRange !== 'CUSTOM') setDateRange('CUSTOM');
                }}
                className="w-full px-2.5 py-1.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* End Date */}
            <div className="space-y-1">
              <label className="text-[10px] text-[#848E9C] uppercase block font-bold">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  if (dateRange !== 'CUSTOM') setDateRange('CUSTOM');
                }}
                className="w-full px-2.5 py-1.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        )}

        {/* Active Filter Tags Row */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px]">
            <span className="text-[#848E9C]">Active Filters:</span>

            {searchTerm && (
              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold">
                <span>Query: "{searchTerm}"</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => setSearchTerm('')} />
              </span>
            )}

            {dateRange !== 'ALL' && (
              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold">
                <span>Range: {dateRange}</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => setDateRange('ALL')} />
              </span>
            )}

            {typeFilter !== 'ALL' && (
              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold">
                <span>Type: {typeFilter}</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => setTypeFilter('ALL')} />
              </span>
            )}

            {currencyFilter !== 'ALL' && (
              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/30 font-bold">
                <span>Currency: {currencyFilter}</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => setCurrencyFilter('ALL')} />
              </span>
            )}

            {minAmount && (
              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 border border-blue-500/30 font-bold">
                <span>Min: {minAmount}</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => setMinAmount('')} />
              </span>
            )}

            {maxAmount && (
              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 border border-blue-500/30 font-bold">
                <span>Max: {maxAmount}</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => setMaxAmount('')} />
              </span>
            )}

            <button
              onClick={handleResetFilters}
              className="text-[#848E9C] hover:text-white underline ml-1 font-bold"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* Main Transactions Table */}
      <div className="overflow-x-auto rounded-lg border border-[#2B2F36]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#0B0E11] text-[11px] uppercase tracking-wider text-[#848E9C] border-b border-[#2B2F36] font-mono">
              <th className="p-3">Type</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
              <th className="p-3">Transaction Hash</th>
              <th className="p-3">Date & Time</th>
              <th className="p-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2B2F36] text-xs font-mono">
            {paginatedTransactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[#848E9C]">
                  <div className="max-w-xs mx-auto space-y-2">
                    <AlertCircle className="w-6 h-6 mx-auto text-[#848E9C]" />
                    <p className="font-bold text-white">No transactions found</p>
                    <p className="text-[11px]">Try adjusting your search criteria or filter tags.</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedTransactions.map((tx) => {
                const isIncoming =
                  tx.type === 'DEPOSIT' || tx.type === 'TRANSFER_RECEIVE' || tx.type === 'STAKING_REWARD';

                return (
                  <tr
                    key={tx.id}
                    onClick={() => setSelectedTx(tx)}
                    className="hover:bg-[#2B2F36]/50 transition-colors cursor-pointer group"
                  >
                    {/* Type Badge */}
                    <td className="p-3">{renderTypeBadge(tx.type)}</td>

                    {/* Amount */}
                    <td className="p-3 font-bold">
                      <span className={isIncoming ? 'text-[#0ECB81]' : 'text-white'}>
                        {isIncoming ? '+' : '-'}
                        {tx.amount} {tx.currency}
                      </span>
                      {tx.fee ? (
                        <span className="block text-[10px] text-[#848E9C] font-normal">
                          Fee: {tx.fee} {tx.currency}
                        </span>
                      ) : null}
                    </td>

                    {/* Status */}
                    <td className="p-3">{renderStatusBadge(tx.status)}</td>

                    {/* Tx Hash */}
                    <td className="p-3">
                      {tx.txHash ? (
                        <div className="flex items-center space-x-1.5">
                          <span className="text-cyan-400 hover:underline">
                            {tx.txHash.substring(0, 8)}...{tx.txHash.substring(tx.txHash.length - 6)}
                          </span>
                          <button
                            onClick={(e) => handleCopyHash(tx.txHash!, e)}
                            className="p-1 rounded hover:bg-[#2B2F36] text-[#848E9C] hover:text-white transition-colors"
                            title="Copy Hash"
                          >
                            {copiedHash === tx.txHash ? (
                              <Check className="w-3 h-3 text-[#0ECB81]" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                          <a
                            href={`https://sepolia.etherscan.io/tx/${tx.txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1 rounded hover:bg-[#2B2F36] text-[#848E9C] hover:text-white transition-colors"
                            title="View on Sepolia Etherscan"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ) : (
                        <span className="text-[#848E9C] italic">Internal Ledger</span>
                      )}
                    </td>

                    {/* Timestamp */}
                    <td className="p-3 text-[#848E9C]">
                      {new Date(tx.createdAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>

                    {/* View Receipt Button */}
                    <td className="p-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTx(tx);
                        }}
                        className="p-1.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-[#848E9C] group-hover:text-cyan-400 group-hover:border-cyan-500/30 transition-all"
                        title="View Full Receipt"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 text-xs font-mono text-[#848E9C]">
          <span>
            Page {currentPage} of {totalPages} ({filteredTransactions.length} total)
          </span>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-[#848E9C] hover:text-white disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setCurrentPage(p)}
                className={`px-2.5 py-1 rounded border text-xs ${
                  currentPage === p
                    ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40 font-bold'
                    : 'bg-[#0B0E11] text-[#848E9C] border-[#2B2F36] hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-[#848E9C] hover:text-white disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Transaction Receipt Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 max-w-md w-full space-y-4 relative shadow-2xl font-mono">
            <button
              onClick={() => setSelectedTx(null)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 border-b border-[#2B2F36] pb-3">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Blockchain Receipt</h3>
            </div>

            <div className="text-center py-2 space-y-1">
              <span className="text-2xl font-bold text-white block">
                {selectedTx.amount} {selectedTx.currency}
              </span>
              <div className="flex justify-center">{renderStatusBadge(selectedTx.status)}</div>
            </div>

            <div className="space-y-2 text-xs bg-[#0B0E11] p-3 rounded-lg border border-[#2B2F36]">
              <div className="flex justify-between border-b border-[#2B2F36]/60 pb-1.5">
                <span className="text-[#848E9C]">Transaction ID:</span>
                <span className="text-white text-[10px]">{selectedTx.id}</span>
              </div>
              <div className="flex justify-between border-b border-[#2B2F36]/60 pb-1.5">
                <span className="text-[#848E9C]">Type:</span>
                <span className="text-cyan-400 font-bold">{selectedTx.type}</span>
              </div>
              <div className="flex justify-between border-b border-[#2B2F36]/60 pb-1.5">
                <span className="text-[#848E9C]">Network Fee:</span>
                <span className="text-white">{selectedTx.fee || 0} {selectedTx.currency}</span>
              </div>
              <div className="flex justify-between border-b border-[#2B2F36]/60 pb-1.5">
                <span className="text-[#848E9C]">Timestamp:</span>
                <span className="text-white">{new Date(selectedTx.createdAt).toLocaleString()}</span>
              </div>

              {selectedTx.fromAddress && (
                <div className="pt-1">
                  <span className="text-[#848E9C] block text-[10px] uppercase">From Address:</span>
                  <span className="text-gray-300 text-[10px] break-all">{selectedTx.fromAddress}</span>
                </div>
              )}

              {selectedTx.toAddress && (
                <div className="pt-1">
                  <span className="text-[#848E9C] block text-[10px] uppercase">To Address:</span>
                  <span className="text-gray-300 text-[10px] break-all">{selectedTx.toAddress}</span>
                </div>
              )}

              {selectedTx.txHash && (
                <div className="pt-1 border-t border-[#2B2F36]/60">
                  <span className="text-[#848E9C] block text-[10px] uppercase">On-Chain Tx Hash:</span>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <span className="text-cyan-400 text-[10px] break-all">{selectedTx.txHash}</span>
                    <button
                      onClick={() => handleCopyHash(selectedTx.txHash!)}
                      className="p-1 bg-[#181A20] border border-[#2B2F36] rounded text-[#848E9C] hover:text-white shrink-0"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {selectedTx.txHash && (
              <a
                href={`https://sepolia.etherscan.io/tx/${selectedTx.txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-colors block text-center"
              >
                <span>View on Sepolia Etherscan</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
