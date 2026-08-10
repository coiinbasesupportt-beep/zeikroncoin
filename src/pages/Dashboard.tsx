import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { StatCard } from '../components/StatCard';
import { PriceChart } from '../components/PriceChart';
import { NotificationCenter } from '../components/NotificationCenter';
import { PortfolioAssetsWidget } from '../components/PortfolioAssetsWidget';
import { PortfolioRebalancer } from '../components/PortfolioRebalancer';
import { TransactionHistory } from '../components/TransactionHistory';
import { CryptoMarketNews } from '../components/CryptoMarketNews';
import { StakingWidget } from '../components/StakingWidget';
import { ExportReportModal } from '../components/ExportReportModal';
import { Toast } from '../components/Toast';
import { Transaction } from '../types';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Send,
  QrCode,
  Copy,
  Check,
  Coins,
  History,
  TrendingUp,
  X,
  Flame,
  PlusCircle,
  ArrowLeftRight,
  HardDrive,
  FileText,
} from 'lucide-react';

interface DashboardProps {
  onNavigate?: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user, wallet, refreshUserData } = useAuth();
  const {
    isConnected,
    connectedAddress,
    activeProvider,
    isSepolia,
    isTestnet,
    networkName,
    networkConfig,
    nativeSymbol,
    switchNetwork,
    ethBalance: web3EthBalance,
    connectWallet,
    txHistory,
  } = useWallet();

  const [portfolioUsd, setPortfolioUsd] = useState<number>(0);
  const [currentPrice, setCurrentPrice] = useState<number>(2.45);
  const [breakdown, setBreakdown] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [copied, setCopied] = useState(false);

  // Modals state
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [isSwapModalOpen, setIsSwapModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isExportReportModalOpen, setIsExportReportModalOpen] = useState(false);

  // Form states
  const [sendRecipient, setSendRecipient] = useState('');
  const [sendCurrency, setSendCurrency] = useState('ZKC');
  const [sendAmount, setSendAmount] = useState('');

  const [depositCurrency, setDepositCurrency] = useState('ZKC');
  const [depositAmount, setDepositAmount] = useState('500');

  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawCurrency, setWithdrawCurrency] = useState('ZKC');
  const [withdrawAmount, setWithdrawAmount] = useState('');

  const [swapFromToken, setSwapFromToken] = useState('ZKC');
  const [swapToToken, setSwapToToken] = useState('USDT');
  const [swapFromAmount, setSwapFromAmount] = useState('100');

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [isRefreshingTx, setIsRefreshingTx] = useState<boolean>(false);

  const fetchOverview = async () => {
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/wallet/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setPortfolioUsd(data.portfolioUsd);
        setBreakdown(data.breakdown);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTransactions = async () => {
    setIsRefreshingTx(true);
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/transactions', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setIsRefreshingTx(false), 500);
    }
  };

  useEffect(() => {
    fetchOverview();
    fetchTransactions();
  }, []);

  const handleCopyAddress = () => {
    if (wallet?.address) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSendCrypto = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/wallet/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          recipientAddress: sendRecipient,
          currency: sendCurrency,
          amount: parseFloat(sendAmount),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setToastType('success');
        setToastMessage(`Sent ${sendAmount} ${sendCurrency} successfully.`);
        setIsSendModalOpen(false);
        setSendRecipient('');
        setSendAmount('');
        await fetchOverview();
        await fetchTransactions();
        await refreshUserData();
      } else {
        setToastType('error');
        setToastMessage(data.error || 'Failed to send crypto.');
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Network error submitting transfer.');
    }
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/deposits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currency: depositCurrency,
          amount: parseFloat(depositAmount),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setToastType('success');
        setToastMessage(`Deposit of ${depositAmount} ${depositCurrency} credited to wallet!`);
        setIsDepositModalOpen(false);
        await fetchOverview();
        await fetchTransactions();
        await refreshUserData();
      } else {
        setToastType('error');
        setToastMessage(data.error || 'Deposit failed.');
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Network error.');
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          walletAddress: withdrawAddress,
          currency: withdrawCurrency,
          amount: parseFloat(withdrawAmount),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setToastType('success');
        setToastMessage('Withdrawal request submitted for approval.');
        setIsWithdrawModalOpen(false);
        setWithdrawAddress('');
        setWithdrawAmount('');
        await fetchOverview();
        await fetchTransactions();
        await refreshUserData();
      } else {
        setToastType('error');
        setToastMessage(data.error || 'Withdrawal failed.');
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Network error.');
    }
  };

  const handleSwapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/wallet/swap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fromToken: swapFromToken,
          toToken: swapToToken,
          fromAmount: parseFloat(swapFromAmount),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setToastType('success');
        setToastMessage(data.message || 'Token swap completed!');
        setIsSwapModalOpen(false);
        await fetchOverview();
        await fetchTransactions();
        await refreshUserData();
      } else {
        setToastType('error');
        setToastMessage(data.error || 'Swap failed.');
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Network error during swap.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage(null)} />
      )}

      {/* Web3 Active Network Status Banner */}
      {isConnected && (
        <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg ${
          isTestnet
            ? 'bg-purple-500/10 border-purple-500/30 text-purple-200'
            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
        }`}>
          <div className="space-y-0.5">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ backgroundColor: networkConfig.badgeColor }} />
              <span className="font-bold text-xs uppercase tracking-wider block text-white font-mono">
                {networkName} ({isTestnet ? 'TESTNET' : 'MAINNET'}) • Chain ID {networkConfig.chainId}
              </span>
            </div>
            <p className="text-xs font-mono text-slate-300">
              {isTestnet
                ? 'Sepolia testnet active. Transactions use test ETH with zero financial value.'
                : `Connected to ${networkName}. Real native ${nativeSymbol} balance is live from your Web3 wallet.`}
            </p>
          </div>
          {isTestnet && (
            <button
              onClick={() => switchNetwork(1)}
              className="px-3.5 py-1.5 rounded font-bold text-xs uppercase tracking-wider text-black bg-cyan-400 hover:bg-cyan-300 transition-all shadow-md shrink-0"
            >
              Switch to Ethereum Mainnet
            </button>
          )}
        </div>
      )}

      {/* Top Banner: User Greeting & Wallet Address */}
      <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <img
            src="/src/assets/images/zeikron_logo_1786318513707.jpg"
            alt="ZeikronCoin Logo"
            className="w-12 h-12 rounded-xl object-cover border border-cyan-500/40 shadow-lg shadow-cyan-500/20 shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-white">Welcome, {user?.fullName}</h1>
            <p className="text-xs text-[#848E9C]">
              ZeikronCoin (ZKC) Verified Portfolio • {isConnected ? networkName : (wallet?.network || 'Sepolia')} EVM Network
            </p>
          </div>
        </div>

        {/* Wallet Address Chip */}
        <div className="flex items-center space-x-2 p-2 rounded bg-[#0B0E11] border border-[#2B2F36]">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-[#0ECB81]' : 'bg-cyan-400'} animate-pulse`} />
          <span className="text-xs font-mono text-[#EAECEF]">
            {isConnected && connectedAddress
              ? `${connectedAddress.substring(0, 10)}...${connectedAddress.substring(34)}`
              : (wallet?.address ? `${wallet.address.substring(0, 10)}...${wallet.address.substring(34)}` : '0x000...000')}
          </span>
          <button
            onClick={() => {
              const addr = isConnected && connectedAddress ? connectedAddress : wallet?.address;
              if (addr) {
                navigator.clipboard.writeText(addr);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }
            }}
            className="p-1 rounded text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-colors"
            title="Copy Wallet Address"
          >
            {copied ? <Check className="w-4 h-4 text-[#0ECB81]" /> : <Copy className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsQrModalOpen(true)}
            className="p-1 rounded text-[#848E9C] hover:text-cyan-400 hover:bg-[#2B2F36] transition-colors"
            title="View QR Code Address"
          >
            <QrCode className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-3">
        {onNavigate && (
          <button
            onClick={() => onNavigate('send-eth')}
            className="px-4 py-2 rounded font-bold text-xs uppercase tracking-wider text-black bg-cyan-400 hover:bg-cyan-300 transition-all flex items-center space-x-2 shadow-lg shadow-cyan-500/20"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send ETH (Universal)</span>
          </button>
        )}

        <button
          onClick={() => {
            if (onNavigate) onNavigate('send-eth');
            else {
              setSendRecipient('0x9e9AD257eF2F3c5fA36E75E31a6b7f2e7b7F31CE');
              setIsSendModalOpen(true);
            }
          }}
          className="px-4 py-2 rounded font-bold text-xs uppercase tracking-wider text-white bg-indigo-600/30 border border-indigo-500/50 hover:bg-indigo-600/50 flex items-center space-x-2 transition-all"
          title="Send ERC-20 / ETH to MetaMask 0x9e9AD257eF2F3c5fA36E75E31a6b7f2e7b7F31CE"
        >
          <Send className="w-3.5 h-3.5 text-indigo-400" />
          <span>Send to MetaMask (0x9e9A...31CE)</span>
        </button>

        <button
          onClick={() => setIsSendModalOpen(true)}
          className="px-4 py-2 rounded font-bold text-xs uppercase tracking-wider text-white bg-[#2B2F36] border border-[#2B2F36] hover:bg-[#343942] transition-all flex items-center space-x-2"
        >
          <Send className="w-3.5 h-3.5 text-cyan-400" />
          <span>Quick Send</span>
        </button>

        <button
          onClick={() => setIsDepositModalOpen(true)}
          className="px-4 py-2 rounded font-bold text-xs uppercase tracking-wider text-white bg-[#2B2F36] border border-[#2B2F36] hover:bg-[#343942] flex items-center space-x-2 transition-all"
        >
          <PlusCircle className="w-3.5 h-3.5 text-cyan-400" />
          <span>Deposit ZKC</span>
        </button>

        {onNavigate && (
          <button
            onClick={() => onNavigate('drive')}
            className="px-4 py-2 rounded font-bold text-xs uppercase tracking-wider text-white bg-[#2B2F36] border border-[#2B2F36] hover:bg-[#343942] flex items-center space-x-2 transition-all"
          >
            <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
            <span>Google Drive Storage</span>
          </button>
        )}

        <button
          onClick={() => setIsWithdrawModalOpen(true)}
          className="px-4 py-2 rounded font-bold text-xs uppercase tracking-wider text-white bg-[#2B2F36] border border-[#2B2F36] hover:bg-[#343942] flex items-center space-x-2 transition-all"
        >
          <ArrowUpRight className="w-3.5 h-3.5 text-[#F6465D]" />
          <span>Withdrawal</span>
        </button>

        <button
          onClick={() => setIsSwapModalOpen(true)}
          className="px-4 py-2 rounded font-bold text-xs uppercase tracking-wider text-white bg-[#2B2F36] border border-[#2B2F36] hover:bg-[#343942] flex items-center space-x-2 transition-all"
        >
          <ArrowLeftRight className="w-3.5 h-3.5 text-amber-400" />
          <span>Instant Swap</span>
        </button>

        <button
          onClick={() => setIsExportReportModalOpen(true)}
          className="px-4 py-2 rounded font-bold text-xs uppercase tracking-wider text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 flex items-center space-x-2 transition-all shadow-lg shadow-cyan-500/10"
        >
          <FileText className="w-3.5 h-3.5 text-cyan-400" />
          <span>Tax Report (PDF/CSV)</span>
        </button>
      </div>

      {/* Portfolio Value & Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Portfolio Value"
          value={`$${portfolioUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
          change="+14.2%"
          icon={Wallet}
          iconBg="bg-[#2B2F36] text-cyan-400 border-[#2B2F36]"
        />
        <StatCard
          title="ZKC Balance"
          value={`${wallet?.zkcBalance.toLocaleString() || 0} ZKC`}
          change="Native Token"
          icon={Coins}
          iconBg="bg-[#2B2F36] text-cyan-400 border-[#2B2F36]"
        />
        <StatCard
          title={`${nativeSymbol} Native Balance`}
          value={
            isConnected && web3EthBalance !== null
              ? `${web3EthBalance.toFixed(4)} ${nativeSymbol}`
              : `${wallet?.ethBalance || 0} ETH`
          }
          change={isConnected ? `${networkConfig.shortName} ${isTestnet ? '(TESTNET)' : ''}` : 'Connect Web3 Wallet'}
          icon={TrendingUp}
          iconBg="bg-[#2B2F36] text-indigo-400 border-[#2B2F36]"
        />
        <StatCard
          title="Staking Yield APY"
          value="14.5%"
          change="Auto Compound"
          icon={Flame}
          iconBg="bg-[#2B2F36] text-amber-400 border-[#2B2F36]"
        />
      </div>

      {/* Chart & Asset Allocation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <PriceChart onPriceUpdate={(p) => setCurrentPrice(p)} />
        </div>

        {/* Right Sidebar: Notification Center & Asset Breakdown */}
        <div className="space-y-5">
          <NotificationCenter
            currentPrice={currentPrice}
            symbol="ZKC"
            onToastTriggered={(msg, type) => {
              setToastType(type === 'error' ? 'error' : 'success');
              setToastMessage(msg);
            }}
          />

          <PortfolioAssetsWidget breakdown={breakdown} totalPortfolioUsd={portfolioUsd} />
        </div>
      </div>

      {/* Portfolio Rebalancer Section */}
      <PortfolioRebalancer
        breakdown={breakdown}
        totalPortfolioUsd={portfolioUsd}
        onRebalanceExecuted={(msg) => {
          setToastType('success');
          setToastMessage(msg);
          fetchOverview();
          fetchTransactions();
        }}
      />

      {/* Zeikron Staking Vaults Section */}
      <StakingWidget
        zkcPriceUsd={currentPrice}
        onSuccessTransaction={() => {
          fetchOverview();
          fetchTransactions();
        }}
      />

      {/* Transaction History Section */}
      <TransactionHistory
        transactions={transactions}
        onRefresh={fetchTransactions}
        walletAddress={wallet?.address}
        isRefreshing={isRefreshingTx}
        onOpenExportReportModal={() => setIsExportReportModalOpen(true)}
      />

      {/* Crypto Market News Section */}
      <CryptoMarketNews />

      {/* Tax & Accounting Report Export Modal */}
      <ExportReportModal
        isOpen={isExportReportModalOpen}
        onClose={() => setIsExportReportModalOpen(false)}
        user={user}
        wallet={wallet}
        breakdown={breakdown}
        transactions={transactions}
        zkcPriceUsd={currentPrice}
      />

      {/* QR Code Modal */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 max-w-sm w-full text-center space-y-4 relative">
            <button
              onClick={() => setIsQrModalOpen(false)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Receive Crypto Address</h3>
            <p className="text-xs text-[#848E9C]">Scan QR Code or copy wallet address to receive ZKC, ETH, or USDT.</p>

            {/* QR Code Visual Placeholder */}
            <div className="w-44 h-44 mx-auto bg-white p-3 rounded-lg shadow-inner flex items-center justify-center border-2 border-cyan-400">
              <div className="w-full h-full border border-dashed border-slate-900 flex items-center justify-center p-2 text-slate-900 font-mono text-[10px] break-all font-bold">
                [QR_ZKC:{wallet?.address.substring(0, 14)}]
              </div>
            </div>

            <div className="p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-cyan-400 break-all">
              {wallet?.address}
            </div>
          </div>
        </div>
      )}

      {/* Send Modal */}
      {isSendModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 max-w-md w-full space-y-4 relative">
            <button onClick={() => setIsSendModalOpen(false)} className="absolute top-4 right-4 text-[#848E9C] hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Send Crypto</h3>
            <form onSubmit={handleSendCrypto} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Currency</label>
                <select
                  value={sendCurrency}
                  onChange={(e) => setSendCurrency(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none font-mono"
                >
                  <option value="ZKC">ZeikronCoin (ZKC)</option>
                  <option value="ETH">Ethereum (ETH)</option>
                  <option value="USDT">Tether USD (USDT)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider">Recipient Address</label>
                  <button
                    type="button"
                    onClick={() => setSendRecipient('0x9e9AD257eF2F3c5fA36E75E31a6b7f2e7b7F31CE')}
                    className="text-[10px] font-mono font-bold text-cyan-400 hover:text-cyan-300 underline"
                  >
                    + Fill MetaMask (0x9e9A...31CE)
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="0x..."
                  value={sendRecipient}
                  onChange={(e) => setSendRecipient(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Amount</label>
                <input
                  type="number"
                  step="any"
                  required
                  placeholder="100"
                  value={sendAmount}
                  onChange={(e) => setSendAmount(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded font-bold text-xs uppercase tracking-wider text-black bg-cyan-500 hover:bg-cyan-400 transition-all shadow-md"
              >
                Confirm & Send Transaction
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Deposit Modal */}
      {isDepositModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 max-w-md w-full space-y-4 relative">
            <button onClick={() => setIsDepositModalOpen(false)} className="absolute top-4 right-4 text-[#848E9C] hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Deposit ZKC Funds</h3>
            <form onSubmit={handleDepositSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Select Currency</label>
                <select
                  value={depositCurrency}
                  onChange={(e) => setDepositCurrency(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none font-mono"
                >
                  <option value="ZKC">ZeikronCoin (ZKC)</option>
                  <option value="ETH">Ethereum (ETH)</option>
                  <option value="USDT">Tether USD (USDT)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Deposit Amount</label>
                <input
                  type="number"
                  required
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded font-bold text-xs uppercase tracking-wider text-black bg-cyan-500 hover:bg-cyan-400 transition-all shadow-md"
              >
                Simulate Web3 Deposit
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Withdrawal Modal */}
      {isWithdrawModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 max-w-md w-full space-y-4 relative">
            <button onClick={() => setIsWithdrawModalOpen(false)} className="absolute top-4 right-4 text-[#848E9C] hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Request Withdrawal</h3>
            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Currency</label>
                <select
                  value={withdrawCurrency}
                  onChange={(e) => setWithdrawCurrency(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none font-mono"
                >
                  <option value="ZKC">ZeikronCoin (ZKC)</option>
                  <option value="ETH">Ethereum (ETH)</option>
                  <option value="USDT">Tether USD (USDT)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Destination Address</label>
                <input
                  type="text"
                  required
                  placeholder="0x..."
                  value={withdrawAddress}
                  onChange={(e) => setWithdrawAddress(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Amount</label>
                <input
                  type="number"
                  required
                  placeholder="50"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none"
                />
              </div>

              <div className="p-3 rounded bg-[#0B0E11] text-[11px] text-[#848E9C] space-y-1">
                <div className="flex justify-between">
                  <span>Network Gas Fee:</span>
                  <span className="font-mono text-white">1.5 {withdrawCurrency}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded font-bold text-xs uppercase tracking-wider text-white bg-[#F6465D] hover:bg-rose-500 shadow-md transition-all"
              >
                Submit Withdrawal Request
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Instant Swap Modal */}
      {isSwapModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 max-w-md w-full space-y-4 relative">
            <button onClick={() => setIsSwapModalOpen(false)} className="absolute top-4 right-4 text-[#848E9C] hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <ArrowLeftRight className="w-4 h-4 text-amber-400" />
              <span>Instant Token Swap</span>
            </h3>

            <form onSubmit={handleSwapSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">From Token</label>
                  <select
                    value={swapFromToken}
                    onChange={(e) => setSwapFromToken(e.target.value)}
                    className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none font-mono"
                  >
                    <option value="ZKC">ZKC</option>
                    <option value="ETH">ETH</option>
                    <option value="USDT">USDT</option>
                    <option value="BTC">BTC</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">To Token</label>
                  <select
                    value={swapToToken}
                    onChange={(e) => setSwapToToken(e.target.value)}
                    className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none font-mono"
                  >
                    <option value="USDT">USDT</option>
                    <option value="ZKC">ZKC</option>
                    <option value="ETH">ETH</option>
                    <option value="BTC">BTC</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Amount to Swap</label>
                <input
                  type="number"
                  required
                  step="any"
                  placeholder="100"
                  value={swapFromAmount}
                  onChange={(e) => setSwapFromAmount(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none"
                />
              </div>

              <div className="p-3 rounded bg-[#0B0E11] border border-[#2B2F36] text-[11px] text-[#848E9C] space-y-1 font-mono">
                <div className="flex justify-between">
                  <span>Slippage Tolerance:</span>
                  <span className="text-white">0.3%</span>
                </div>
                <div className="flex justify-between">
                  <span>Protocol Swap Fee:</span>
                  <span className="text-white">0.3%</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded font-bold text-xs uppercase tracking-wider text-black bg-amber-400 hover:bg-amber-300 shadow-md transition-all"
              >
                Execute Instant Swap
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
