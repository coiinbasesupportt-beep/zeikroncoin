import React, { useState } from 'react';
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Filter,
  CheckCircle2,
  X,
  PieChart,
  DollarSign,
  ShieldCheck,
  HelpCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { User, Wallet, Transaction } from '../types';
import {
  ReportFilterOptions,
  PortfolioAsset,
  exportToCSV,
  exportToPDFPrint,
  filterTransactions,
} from '../utils/exportUtils';

interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  wallet: Wallet | null;
  breakdown: any[];
  transactions: Transaction[];
  zkcPriceUsd?: number;
}

export const ExportReportModal: React.FC<ExportReportModalProps> = ({
  isOpen,
  onClose,
  user,
  wallet,
  breakdown,
  transactions,
  zkcPriceUsd = 2.45,
}) => {
  const [filterOptions, setFilterOptions] = useState<ReportFilterOptions>({
    dateRange: 'ALL',
    currencyFilter: 'ALL',
    typeFilter: 'ALL',
  });

  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  // Prepare portfolio assets list
  const assets: PortfolioAsset[] = breakdown.map((item) => ({
    symbol: item.symbol,
    name: item.name || item.symbol,
    balance: item.balance || 0,
    priceUsd: item.priceUsd || (item.symbol === 'ZKC' ? zkcPriceUsd : 1),
    valueUsd: item.valueUsd || 0,
    allocationPct: item.percentage || 0,
  }));

  const filteredTxs = filterTransactions(transactions, filterOptions);

  // Compute tax metrics preview
  const totalVolumeUsd = filteredTxs.reduce((sum, t) => sum + t.amount * zkcPriceUsd, 0);
  const totalFeesPaidUsd = filteredTxs.reduce((sum, t) => sum + t.fee, 0);

  const handleExportCSV = () => {
    exportToCSV(user, wallet, assets, transactions, filterOptions);
    setDownloadSuccessMessage('CSV Tax Ledger downloaded successfully!');
    setTimeout(() => setDownloadSuccessMessage(null), 4000);
  };

  const handleExportPDF = () => {
    exportToPDFPrint(user, wallet, assets, transactions, filterOptions, zkcPriceUsd);
    setDownloadSuccessMessage('Official PDF Report generated in new window!');
    setTimeout(() => setDownloadSuccessMessage(null), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
      <div className="w-full max-w-2xl bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-[#0B0E11] border-b border-[#2B2F36] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-500 flex items-center justify-center text-black font-bold">
              <FileText className="w-5 h-5 fill-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Tax & Accounting Report Generator
              </h3>
              <p className="text-xs text-[#848E9C]">
                Export official portfolio snapshots & transaction history for capital gains reporting
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#181A20] text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 font-mono text-xs">
          {/* Success Banner */}
          {downloadSuccessMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center space-x-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="font-bold">{downloadSuccessMessage}</span>
            </div>
          )}

          {/* Account Overview Box */}
          <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B2F36] grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="text-[10px] text-[#848E9C] uppercase block">Account Holder</span>
              <span className="text-sm font-bold text-white block">{user?.fullName || 'Zeikron User'}</span>
              <span className="text-[10px] text-cyan-400">{user?.email}</span>
            </div>

            <div>
              <span className="text-[10px] text-[#848E9C] uppercase block">Primary Address</span>
              <span className="text-xs font-bold text-white break-all block">
                {wallet?.address || '0x...'}
              </span>
              <span className="text-[10px] text-emerald-400">
                {wallet?.chain || 'Ethereum'} ({wallet?.network || 'Sepolia'})
              </span>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider flex items-center space-x-1.5">
              <Filter className="w-3.5 h-3.5 text-cyan-400" />
              <span>Report Filters & Time Period</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Date Range Selection */}
              <div className="space-y-1">
                <label className="text-[10px] text-[#848E9C] uppercase block">Date Range</label>
                <select
                  value={filterOptions.dateRange}
                  onChange={(e) =>
                    setFilterOptions({ ...filterOptions, dateRange: e.target.value as any })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#2B2F36] text-white font-bold focus:border-cyan-500 focus:outline-none"
                >
                  <option value="ALL">All Time History</option>
                  <option value="YTD">Year To Date (YTD 2026)</option>
                  <option value="LAST_30">Last 30 Days</option>
                  <option value="LAST_90">Last 90 Days</option>
                </select>
              </div>

              {/* Currency Selection */}
              <div className="space-y-1">
                <label className="text-[10px] text-[#848E9C] uppercase block">Asset Currency</label>
                <select
                  value={filterOptions.currencyFilter}
                  onChange={(e) =>
                    setFilterOptions({ ...filterOptions, currencyFilter: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#2B2F36] text-white font-bold focus:border-cyan-500 focus:outline-none"
                >
                  <option value="ALL">All Assets (ZKC, ETH, USDT, BTC)</option>
                  <option value="ZKC">ZeikronCoin (ZKC)</option>
                  <option value="ETH">Ethereum (ETH)</option>
                  <option value="USDT">Tether USD (USDT)</option>
                  <option value="BTC">Bitcoin (BTC)</option>
                </select>
              </div>

              {/* Type Selection */}
              <div className="space-y-1">
                <label className="text-[10px] text-[#848E9C] uppercase block">Transaction Class</label>
                <select
                  value={filterOptions.typeFilter}
                  onChange={(e) =>
                    setFilterOptions({ ...filterOptions, typeFilter: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#2B2F36] text-white font-bold focus:border-cyan-500 focus:outline-none"
                >
                  <option value="ALL">All Event Types</option>
                  <option value="DEPOSIT">Deposits</option>
                  <option value="WITHDRAWAL">Withdrawals</option>
                  <option value="STAKING_REWARD">Staking Rewards Yield</option>
                  <option value="SWAP">Token Swaps</option>
                  <option value="TRANSFER_SEND">Sent Transfers</option>
                  <option value="TRANSFER_RECEIVE">Received Transfers</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quick Metrics Live Preview */}
          <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B2F36] space-y-2">
            <span className="text-[10px] text-[#848E9C] uppercase block font-bold">
              Matching Records Summary ({filteredTxs.length} Transactions Found)
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-xs">
              <div>
                <span className="text-[10px] text-[#848E9C] block">Total Event Count</span>
                <span className="font-bold text-white">{filteredTxs.length} Ledger Events</span>
              </div>

              <div>
                <span className="text-[10px] text-[#848E9C] block">Estimated Event Volume</span>
                <span className="font-bold text-cyan-400">
                  ≈ ${totalVolumeUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-[#848E9C] block">Total Network Fees</span>
                <span className="font-bold text-amber-400">${totalFeesPaidUsd.toFixed(2)} USD</span>
              </div>
            </div>
          </div>

          {/* Format Options Description */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* PDF Option Card */}
            <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B2F36] space-y-3 hover:border-cyan-500/50 transition-all flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2 text-cyan-400 font-bold">
                  <Printer className="w-4 h-4" />
                  <span>Official PDF Statement</span>
                </div>
                <p className="text-[11px] text-[#848E9C] leading-relaxed">
                  Generates an official print-ready PDF statement formatted for official tax filings, audit trails, and CPA accounting records.
                </p>
              </div>

              <button
                onClick={handleExportPDF}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-lg shadow-cyan-500/10"
              >
                <Printer className="w-4 h-4" />
                <span>Export PDF Statement</span>
              </button>
            </div>

            {/* CSV Option Card */}
            <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B2F36] space-y-3 hover:border-emerald-500/50 transition-all flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold">
                  <Download className="w-4 h-4" />
                  <span>Tax CSV Ledger</span>
                </div>
                <p className="text-[11px] text-[#848E9C] leading-relaxed">
                  Downloads a structured CSV dataset compatible with CoinTracker, Koinly, TurboTax, Microsoft Excel, and Google Sheets.
                </p>
              </div>

              <button
                onClick={handleExportCSV}
                className="w-full py-2.5 rounded-lg bg-[#181A20] hover:bg-[#222630] text-emerald-400 border border-emerald-500/30 font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Download CSV File</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#0B0E11] border-t border-[#2B2F36] flex items-center justify-between text-[11px] text-[#848E9C] font-mono">
          <div className="flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Encrypted Ledger Export</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#181A20] border border-[#2B2F36] text-white hover:bg-[#2B2F36] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
