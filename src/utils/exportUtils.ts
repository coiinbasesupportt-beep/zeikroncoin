import { Transaction, Wallet, User } from '../types';

export interface ReportFilterOptions {
  dateRange: 'ALL' | 'YTD' | 'LAST_30' | 'LAST_90';
  currencyFilter: string;
  typeFilter: string;
}

export interface PortfolioAsset {
  symbol: string;
  name: string;
  balance: number;
  priceUsd: number;
  valueUsd: number;
  allocationPct: number;
}

/**
 * Filter transactions based on date range and filters
 */
export function filterTransactions(
  transactions: Transaction[],
  options: ReportFilterOptions
): Transaction[] {
  let filtered = [...transactions];

  const now = new Date();
  if (options.dateRange === 'YTD') {
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    filtered = filtered.filter((t) => new Date(t.createdAt) >= startOfYear);
  } else if (options.dateRange === 'LAST_30') {
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 3600 * 1000);
    filtered = filtered.filter((t) => new Date(t.createdAt) >= thirtyDaysAgo);
  } else if (options.dateRange === 'LAST_90') {
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 3600 * 1000);
    filtered = filtered.filter((t) => new Date(t.createdAt) >= ninetyDaysAgo);
  }

  if (options.currencyFilter && options.currencyFilter !== 'ALL') {
    filtered = filtered.filter((t) => t.currency.toUpperCase() === options.currencyFilter.toUpperCase());
  }

  if (options.typeFilter && options.typeFilter !== 'ALL') {
    filtered = filtered.filter((t) => t.type === options.typeFilter);
  }

  return filtered;
}

/**
 * Generate CSV text string and trigger browser download
 */
export function exportToCSV(
  user: User | null,
  wallet: Wallet | null,
  assets: PortfolioAsset[],
  transactions: Transaction[],
  options: ReportFilterOptions
) {
  const filteredTxs = filterTransactions(transactions, options);
  const reportDate = new Date().toISOString().split('T')[0];

  let csvContent = `ZEIKRONCOIN (ZKC) ECOSYSTEM - TAX & ACCOUNTING REPORT\n`;
  csvContent += `Report Generated Date,${new Date().toUTCString()}\n`;
  csvContent += `Account Holder,${user?.fullName || 'Zeikron User'} (${user?.email || 'N/A'})\n`;
  csvContent += `Wallet Address,${wallet?.address || 'N/A'}\n`;
  csvContent += `Primary Chain,${wallet?.chain || 'Ethereum'} (${wallet?.network || 'Sepolia'})\n`;
  csvContent += `Filter Date Range,${options.dateRange}\n\n`;

  // Portfolio Snapshot Section
  csvContent += `PORTFOLIO ASSET BREAKDOWN\n`;
  csvContent += `Asset Symbol,Asset Name,Balance,Unit Price (USD),Total Value (USD),Allocation (%)\n`;

  let totalPortfolioValueUsd = 0;
  assets.forEach((asset) => {
    totalPortfolioValueUsd += asset.valueUsd;
    csvContent += `"${asset.symbol}","${asset.name}",${asset.balance.toFixed(6)},${asset.priceUsd.toFixed(2)},${asset.valueUsd.toFixed(2)},${asset.allocationPct.toFixed(2)}%\n`;
  });
  csvContent += `TOTAL PORTFOLIO VALUE USD,,,,$${totalPortfolioValueUsd.toFixed(2)},\n\n`;

  // Transaction Ledger Section for Tax & Accounting
  csvContent += `TRANSACTION HISTORY & TAX LEDGER\n`;
  csvContent += `Transaction ID,Date & Time (UTC),Tax Classification,Currency,Amount,Fee (USD),Status,Tx Hash / Address,Metadata / Notes\n`;

  filteredTxs.forEach((tx) => {
    const formattedDate = new Date(tx.createdAt).toISOString();
    const cleanNotes = (tx.metadata || '').replace(/"/g, '""');
    const hashOrAddress = tx.txHash || tx.toAddress || tx.fromAddress || 'N/A';

    csvContent += `"${tx.id}","${formattedDate}","${tx.type}","${tx.currency}",${tx.amount},${tx.fee.toFixed(2)},"${tx.status}","${hashOrAddress}","${cleanNotes}"\n`;
  });

  // Blob Download Trigger
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `ZeikronCoin_Tax_Report_${reportDate}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Open printable PDF statement report in a separate styled window
 */
export function exportToPDFPrint(
  user: User | null,
  wallet: Wallet | null,
  assets: PortfolioAsset[],
  transactions: Transaction[],
  options: ReportFilterOptions,
  currentZkcPrice: number = 2.45
) {
  const filteredTxs = filterTransactions(transactions, options);
  const reportDate = new Date().toLocaleString();
  const reportId = `ZKC-RPT-${Math.floor(100000 + Math.random() * 900000)}`;

  const totalPortfolioValueUsd = assets.reduce((sum, a) => sum + a.valueUsd, 0);

  // Compute tax classification totals
  const totalRewards = filteredTxs
    .filter((t) => t.type === 'STAKING_REWARD' && t.status === 'COMPLETED')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalDeposits = filteredTxs
    .filter((t) => (t.type === 'DEPOSIT' || t.type === 'TRANSFER_RECEIVE') && t.status === 'COMPLETED')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalWithdrawals = filteredTxs
    .filter((t) => (t.type === 'WITHDRAWAL' || t.type === 'TRANSFER_SEND') && t.status === 'COMPLETED')
    .reduce((sum, t) => sum + t.amount, 0);

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups for this app to generate and view the PDF report.');
    return;
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>ZeikronCoin Tax & Portfolio Report - ${reportId}</title>
      <style>
        @media print {
          body { margin: 0; padding: 20px; font-size: 12px; }
          .no-print { display: none !important; }
          .page-break { page-break-after: always; }
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          color: #1a202c;
          background: #ffffff;
          margin: 0;
          padding: 40px;
          line-height: 1.5;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 2px solid #0d9488;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .logo-title {
          font-size: 24px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.5px;
        }
        .subtitle {
          font-size: 13px;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 600;
        }
        .report-meta {
          text-align: right;
          font-size: 12px;
          color: #475569;
        }
        .section-title {
          font-size: 14px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #0f172a;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 6px;
          margin-top: 30px;
          margin-bottom: 16px;
        }
        .user-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          background: #f8fafc;
          padding: 16px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          margin-bottom: 24px;
        }
        .info-label {
          font-size: 11px;
          text-transform: uppercase;
          color: #64748b;
          font-weight: 600;
        }
        .info-value {
          font-size: 13px;
          font-weight: 700;
          color: #0f172a;
          word-break: break-all;
        }
        .kpi-container {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 24px;
        }
        .kpi-card {
          background: #f1f5f9;
          padding: 12px;
          border-radius: 6px;
          border-left: 4px solid #0d9488;
        }
        .kpi-title { font-size: 10px; color: #475569; text-transform: uppercase; font-weight: 600; }
        .kpi-value { font-size: 16px; font-weight: 800; color: #0f172a; margin-top: 4px; }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 24px;
          font-size: 12px;
        }
        th {
          background: #f1f5f9;
          color: #334155;
          text-align: left;
          padding: 10px;
          font-size: 11px;
          text-transform: uppercase;
          font-weight: 700;
          border-bottom: 2px solid #cbd5e1;
        }
        td {
          padding: 10px;
          border-bottom: 1px solid #e2e8f0;
          color: #1e293b;
        }
        tr:nth-child(even) { background: #fafafa; }
        .badge {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
        }
        .badge-COMPLETED { background: #dcfce7; color: #166534; }
        .badge-PENDING { background: #fef9c3; color: #854d0e; }
        .badge-[#F6465D] { background: #fee2e2; color: #991b1b; }
        .action-bar {
          position: fixed;
          bottom: 20px;
          right: 20px;
          display: flex;
          gap: 10px;
          background: rgba(15, 23, 42, 0.9);
          padding: 10px 16px;
          border-radius: 30px;
          box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3);
        }
        .btn-print {
          background: #0d9488;
          color: white;
          border: none;
          padding: 8px 18px;
          border-radius: 20px;
          font-weight: 700;
          cursor: pointer;
          font-size: 13px;
        }
        .btn-close {
          background: #475569;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 20px;
          font-weight: 600;
          cursor: pointer;
          font-size: 13px;
        }
        .disclaimer {
          font-size: 10px;
          color: #94a3b8;
          border-top: 1px solid #e2e8f0;
          padding-top: 12px;
          margin-top: 40px;
          text-align: justify;
        }
      </style>
    </head>
    <body>
      <div class="action-bar no-print">
        <button class="btn-print" onclick="window.print()">🖨️ Print / Save as PDF</button>
        <button class="btn-close" onclick="window.close()">Close Window</button>
      </div>

      <div class="header">
        <div>
          <div class="logo-title">ZeikronCoin (ZKC) Ecosystem</div>
          <div class="subtitle">Official Financial & Tax Accounting Statement</div>
        </div>
        <div class="report-meta">
          <div><strong>Report ID:</strong> ${reportId}</div>
          <div><strong>Generated Date:</strong> ${reportDate}</div>
          <div><strong>Period:</strong> ${options.dateRange}</div>
        </div>
      </div>

      <!-- Account Details -->
      <div class="user-grid">
        <div>
          <div class="info-label">Account Holder</div>
          <div class="info-value">${user?.fullName || 'Zeikron Ecosystem Member'}</div>
          <div class="info-label" style="margin-top: 8px;">Email Address</div>
          <div class="info-value">${user?.email || 'N/A'}</div>
        </div>
        <div>
          <div class="info-label">Primary Wallet Address</div>
          <div class="info-value">${wallet?.address || 'N/A'}</div>
          <div class="info-label" style="margin-top: 8px;">Network / Chain</div>
          <div class="info-value">${wallet?.chain || 'Ethereum'} (${wallet?.network || 'Sepolia Testnet'})</div>
        </div>
      </div>

      <!-- KPI Summary -->
      <div class="kpi-container">
        <div class="kpi-card">
          <div class="kpi-title">Total Portfolio Value</div>
          <div class="kpi-value">$${totalPortfolioValueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">ZKC Staking & Yield</div>
          <div class="kpi-value">+${totalRewards.toFixed(2)} ZKC</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Inbound Transfers</div>
          <div class="kpi-value">+${totalDeposits.toFixed(2)} Tokens</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Outbound Transfers</div>
          <div class="kpi-value">-${totalWithdrawals.toFixed(2)} Tokens</div>
        </div>
      </div>

      <!-- Asset Holdings -->
      <div class="section-title">Asset Holdings & Cost Basis Snapshot</div>
      <table>
        <thead>
          <tr>
            <th>Asset</th>
            <th>Balance</th>
            <th>Unit Price (USD)</th>
            <th>Market Value (USD)</th>
            <th>Portfolio Allocation</th>
          </tr>
        </thead>
        <tbody>
          ${assets
            .map(
              (a) => `
            <tr>
              <td><strong>${a.name} (${a.symbol})</strong></td>
              <td>${a.balance.toFixed(6)} ${a.symbol}</td>
              <td>$${a.priceUsd.toFixed(2)}</td>
              <td><strong>$${a.valueUsd.toFixed(2)}</strong></td>
              <td>${a.allocationPct.toFixed(2)}%</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>

      <!-- Transaction History Table -->
      <div class="section-title">Accounting Ledger & Tax Classification (${filteredTxs.length} Records)</div>
      <table>
        <thead>
          <tr>
            <th>Date & Time (UTC)</th>
            <th>Classification</th>
            <th>Amount</th>
            <th>Fee (USD)</th>
            <th>Status</th>
            <th>Tx Hash / Details</th>
          </tr>
        </thead>
        <tbody>
          ${filteredTxs.length === 0 ? '<tr><td colspan="6" style="text-align:center;">No transaction records found for selected filters.</td></tr>' : ''}
          ${filteredTxs
            .map(
              (tx) => `
            <tr>
              <td>${new Date(tx.createdAt).toLocaleString()}</td>
              <td><strong>${tx.type}</strong></td>
              <td>${tx.amount} ${tx.currency}</td>
              <td>$${tx.fee.toFixed(2)}</td>
              <td><span class="badge badge-${tx.status}">${tx.status}</span></td>
              <td style="font-family: monospace; font-size: 11px;">
                ${tx.txHash ? tx.txHash.substring(0, 14) + '...' : tx.metadata || 'N/A'}
              </td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>

      <!-- Disclaimer -->
      <div class="disclaimer">
        <strong>Tax & Legal Disclaimer:</strong> This statement is generated for informational, accounting, and capital gains tracking purposes within the ZeikronCoin (ZKC) web platform. Crypto asset valuation is subject to volatility. Users are solely responsible for calculating official local tax obligations in accordance with relevant jurisdictions.
      </div>

      <script>
        // Auto trigger print prompt on load
        window.addEventListener('DOMContentLoaded', () => {
          setTimeout(() => {
            // window.print();
          }, 600);
        });
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
