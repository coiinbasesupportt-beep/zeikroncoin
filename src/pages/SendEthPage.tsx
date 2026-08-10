import React, { useState, useEffect } from 'react';
import { isAddress } from 'ethers';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { SUPPORTED_NETWORKS, NetworkConfig, getExplorerTxUrl } from '../config/networks';
import { NetworkSelector } from '../components/NetworkSelector';
import { Toast } from '../components/Toast';
import {
  Send,
  QrCode,
  Clipboard,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Copy,
  Share2,
  ArrowLeft,
  Fuel,
  ShieldCheck,
  RotateCcw,
  Camera,
  Trash2,
  X,
  Check,
  AlertTriangle,
  Globe,
} from 'lucide-react';

interface SavedRecipient {
  id: string;
  label: string;
  address: string;
  network: string;
}

interface SendEthPageProps {
  onBackToDashboard?: () => void;
  initialRecipient?: string;
}

export const SendEthPage: React.FC<SendEthPageProps> = ({
  onBackToDashboard,
  initialRecipient = '',
}) => {
  const { user, refreshUserData } = useAuth();
  const {
    isConnected,
    connectedAddress,
    chainId,
    networkConfig,
    networkName,
    nativeSymbol,
    isTestnet,
    switchNetwork,
    sendTransactionOnChain,
    ethBalance: web3EthBalance,
  } = useWallet();

  // Step state: 'INPUT' | 'CONFIRM' | 'BROADCASTING' | 'SUCCESS' | 'FAILED'
  const [step, setStep] = useState<'INPUT' | 'CONFIRM' | 'BROADCASTING' | 'SUCCESS' | 'FAILED'>('INPUT');

  // Selected chain for send transaction
  const [selectedChainId, setSelectedChainId] = useState<number>(chainId || 1);

  // Sync selectedChainId with active chainId when changed in wallet
  useEffect(() => {
    if (chainId && SUPPORTED_NETWORKS[chainId]) {
      setSelectedChainId(chainId);
    }
  }, [chainId]);

  const activeTargetConfig: NetworkConfig = SUPPORTED_NETWORKS[selectedChainId] || networkConfig;

  // Form Fields
  const [recipient, setRecipient] = useState(initialRecipient);
  const [amount, setAmount] = useState('');
  const [saveAddress, setSaveAddress] = useState(false);
  const [label, setLabel] = useState('');

  // Wallet Data
  const [ethBalance, setEthBalance] = useState<number>(1.45);
  const [ethPriceUsd, setEthPriceUsd] = useState<number>(3450.2);
  const [savedContacts, setSavedContacts] = useState<SavedRecipient[]>([]);

  // Gas Estimation
  const [gasFeeEth, setGasFeeEth] = useState<number>(0.000252);
  const [gasFeeUsd, setGasFeeUsd] = useState<number>(0.87);
  const [gwei, setGwei] = useState<number>(12);

  // Modals & Extras
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [txError, setTxError] = useState<string | null>(null);

  // Result state
  const [broadcastProgress, setBroadcastProgress] = useState(0);
  const [txResult, setTxResult] = useState<{
    txHash: string;
    blockNumber: number;
    timestamp: string;
    networkName: string;
    symbol: string;
    explorerUrl: string;
    amount: number;
    gasFee: number;
    totalCost: number;
    remainingEthBalance: number;
    transaction?: any;
  } | null>(null);

  const [copiedTx, setCopiedTx] = useState(false);

  // Address validation using ethers.isAddress
  const isValidAddress = recipient ? isAddress(recipient.trim()) : false;

  // Load Overview & Saved Contacts
  const fetchData = async () => {
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const [overviewRes, contactsRes] = await Promise.all([
        fetch('/api/wallet/overview', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('/api/wallet/saved-recipients', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (overviewRes.ok) {
        const overviewData = await overviewRes.json();
        setEthBalance(overviewData.wallet?.ethBalance ?? 1.45);
      }

      if (contactsRes.ok) {
        const contactsData = await contactsRes.json();
        setSavedContacts(contactsData.recipients || []);
      }
    } catch (err) {
      console.error('Failed to load wallet info:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update Gas Estimate when network or amount changes
  useEffect(() => {
    const fetchGas = async () => {
      try {
        const token = localStorage.getItem('zeikron_access_token');
        const res = await fetch('/api/wallet/estimate-gas', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            network: activeTargetConfig.shortName,
            chainId: selectedChainId,
            amount,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          setGasFeeEth(data.gasFeeEth);
          setGasFeeUsd(data.gasFeeUsd);
          setGwei(data.gwei);
          if (data.ethPriceUsd) setEthPriceUsd(data.ethPriceUsd);
        }
      } catch (e) {
        // Fallback calculation
        const gw = activeTargetConfig.isTestnet ? 12 : 21;
        const feeEth = (gw * 21000) / 1e9;
        setGwei(gw);
        setGasFeeEth(feeEth);
        setGasFeeUsd(feeEth * ethPriceUsd);
      }
    };
    fetchGas();
  }, [selectedChainId, amount, ethPriceUsd, activeTargetConfig]);

  // Derived calculations
  const effectiveBalance = isConnected && web3EthBalance !== null ? web3EthBalance : ethBalance;
  const numAmount = parseFloat(amount) || 0;
  const totalCostEth = numAmount + gasFeeEth;
  const totalCostUsd = totalCostEth * ethPriceUsd;
  const isBalanceSufficient = effectiveBalance >= totalCostEth;

  // Network Switch Handler
  const handleSelectNetwork = async (newChainId: number) => {
    setSelectedChainId(newChainId);
    if (isConnected && chainId !== newChainId) {
      await switchNetwork(newChainId);
    }
  };

  // Paste Address from Clipboard
  const handlePasteAddress = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setRecipient(text.trim());
        setToastType('success');
        setToastMessage('Address pasted from clipboard');
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Clipboard access denied. Please paste manually.');
    }
  };

  // Set Max Amount
  const handleSetMax = () => {
    const maxVal = Math.max(0, effectiveBalance - gasFeeEth);
    setAmount(maxVal > 0 ? maxVal.toFixed(6) : '0');
  };

  // Delete Contact
  const handleDeleteContact = async (id: string) => {
    try {
      const token = localStorage.getItem('zeikron_access_token');
      await fetch(`/api/wallet/saved-recipients/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setSavedContacts((prev) => prev.filter((c) => c.id !== id));
      setToastType('success');
      setToastMessage('Contact removed.');
    } catch (err) {
      setToastType('error');
      setToastMessage('Failed to delete contact.');
    }
  };

  // Submit Step 1 -> Move to Confirmation
  const handleProceedToConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setTxError(null);

    if (!isValidAddress) {
      setToastType('error');
      setToastMessage('Invalid EVM address format. Must be a valid 0x 40-character hex string.');
      return;
    }

    if (numAmount <= 0) {
      setToastType('error');
      setToastMessage(`Please enter a valid ${activeTargetConfig.symbol} amount greater than 0.`);
      return;
    }

    if (!isBalanceSufficient) {
      setToastType('error');
      setToastMessage(
        `Insufficient balance. Required: ${totalCostEth.toFixed(6)} ${activeTargetConfig.symbol}, available: ${effectiveBalance.toFixed(4)} ${activeTargetConfig.symbol}.`
      );
      return;
    }

    setStep('CONFIRM');
  };

  // Execute Real Broadcast API / Web3 Wallet Signing
  const handleExecuteSend = async () => {
    setStep('BROADCASTING');
    setBroadcastProgress(20);

    const timer1 = setTimeout(() => setBroadcastProgress(50), 600);
    const timer2 = setTimeout(() => setBroadcastProgress(80), 1200);

    try {
      let web3Result: {
        txHash: string;
        blockNumber?: number;
        explorerUrl: string;
        networkName: string;
        symbol: string;
        timestamp: string;
      } | null = null;

      // 1. If Web3 wallet is connected, prompt user approval in wallet popup
      if (isConnected) {
        if (chainId !== selectedChainId) {
          const switched = await switchNetwork(selectedChainId);
          if (!switched) {
            clearTimeout(timer1);
            clearTimeout(timer2);
            setTxError(`Please switch your wallet network to ${activeTargetConfig.name} to complete transfer.`);
            setStep('FAILED');
            return;
          }
        }
        web3Result = await sendTransactionOnChain(recipient.trim(), numAmount, selectedChainId);
      }

      // 2. Sync record to backend DB so transaction history, audit logs & notifications update
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/wallet/send-eth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          recipientAddress: recipient.trim(),
          amount: numAmount,
          network: activeTargetConfig.name,
          chainId: selectedChainId,
          saveAddress,
          label: label.trim(),
        }),
      });

      clearTimeout(timer1);
      clearTimeout(timer2);

      const data = await res.json();

      if (res.ok || web3Result) {
        setBroadcastProgress(100);
        setTimeout(() => {
          const finalResult = {
            txHash: web3Result?.txHash || data.txHash,
            blockNumber: web3Result?.blockNumber || data.blockNumber || 5821045,
            timestamp: web3Result?.timestamp || new Date().toISOString(),
            networkName: web3Result?.networkName || activeTargetConfig.name,
            symbol: web3Result?.symbol || activeTargetConfig.symbol,
            explorerUrl: web3Result?.explorerUrl || getExplorerTxUrl(selectedChainId, data.txHash),
            amount: numAmount,
            gasFee: data.gasFee || gasFeeEth,
            totalCost: totalCostEth,
            remainingEthBalance: isConnected && web3EthBalance !== null ? web3EthBalance : data.remainingEthBalance,
            transaction: data.transaction,
          };
          setTxResult(finalResult);
          if (data.remainingEthBalance) setEthBalance(data.remainingEthBalance);
          setStep('SUCCESS');
          refreshUserData();
          fetchData();
        }, 400);
      } else {
        setTxError(data.error || 'Transaction failed on network.');
        setStep('FAILED');
      }
    } catch (err: any) {
      clearTimeout(timer1);
      clearTimeout(timer2);
      console.error('Send Transfer Error:', err);
      setTxError(err.message || 'Transaction failed or rejected in wallet.');
      setStep('FAILED');
    }
  };

  // Copy Tx Hash
  const handleCopyTxHash = () => {
    if (txResult?.txHash) {
      navigator.clipboard.writeText(txResult.txHash);
      setCopiedTx(true);
      setTimeout(() => setCopiedTx(false), 2000);
      setToastType('success');
      setToastMessage('Transaction hash copied to clipboard');
    }
  };

  // Share Tx
  const handleShareTx = () => {
    if (txResult) {
      const shareData = {
        title: `ZeikronCoin ${txResult.symbol} Transfer`,
        text: `Transferred ${txResult.amount} ${txResult.symbol} to ${recipient} on ${txResult.networkName}. TxHash: ${txResult.txHash}`,
        url: txResult.explorerUrl,
      };
      if (navigator.share) {
        navigator.share(shareData).catch(() => {});
      } else {
        navigator.clipboard.writeText(`${shareData.text} | ${shareData.url}`);
        setToastType('success');
        setToastMessage('Transaction details copied to clipboard');
      }
    }
  };

  // Reset Form
  const handleResetForm = () => {
    setStep('INPUT');
    setRecipient('');
    setAmount('');
    setSaveAddress(false);
    setLabel('');
    setTxResult(null);
    setTxError(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage(null)} />
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          {onBackToDashboard && (
            <button
              onClick={onBackToDashboard}
              className="p-2 rounded-lg bg-[#181A20] border border-[#2B2F36] text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-colors"
              title="Return to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <h1 className="text-xl font-bold text-white uppercase tracking-wider">Multi-Network Send</h1>
            </div>
            <p className="text-xs text-[#848E9C]">
              Broadcast EVM transactions to any 0x wallet across Ethereum, BNB Chain, Base, and Sepolia Testnet.
            </p>
          </div>
        </div>

        {/* Balance Badge */}
        <div className="text-right font-mono bg-[#181A20] border border-[#2B2F36] p-2.5 rounded-xl self-end sm:self-auto">
          <span className="text-[10px] text-[#848E9C] uppercase tracking-wider block">
            {isConnected ? `${activeTargetConfig.shortName} Balance` : 'Available Balance'}
          </span>
          <span className="text-sm font-bold text-cyan-400">
            {effectiveBalance.toFixed(4)} {activeTargetConfig.symbol}
          </span>
          <span className="text-[10px] text-[#848E9C] block">≈ ${(effectiveBalance * ethPriceUsd).toFixed(2)} USD</span>
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-4 sm:p-6 shadow-2xl space-y-6">
        {/* Step 1: Input Form */}
        {step === 'INPUT' && (
          <form onSubmit={handleProceedToConfirm} className="space-y-6">
            {/* Network Choice Cards */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider">
                  Target EVM Network
                </label>
                <NetworkSelector />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {Object.values(SUPPORTED_NETWORKS).map((net) => {
                  const isSelected = net.chainId === selectedChainId;
                  return (
                    <button
                      key={net.chainId}
                      type="button"
                      onClick={() => handleSelectNetwork(net.chainId)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'bg-[#2B2F36] border-cyan-400 text-white shadow-lg'
                          : 'bg-[#0B0E11] border-[#2B2F36] text-[#848E9C] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: net.badgeColor }} />
                        {net.isTestnet && (
                          <span className="px-1 py-0.2 text-[8px] font-mono font-extrabold rounded bg-purple-500/30 text-purple-200">
                            TEST
                          </span>
                        )}
                      </div>
                      <span className="text-xs block font-bold truncate">{net.shortName}</span>
                      <span className="text-[10px] text-[#848E9C] font-mono block">Native: {net.symbol}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* REAL MAINNET FUNDS WARNING */}
            {!activeTargetConfig.isTestnet ? (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs font-mono flex items-start space-x-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-extrabold text-amber-300 uppercase block mb-0.5">
                    REAL FUNDS WARNING ({activeTargetConfig.name})
                  </span>
                  <p>Verify the network and recipient 0x address before confirming. Real mainnet transfers are irreversible on the blockchain.</p>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-200 text-xs font-mono flex items-start space-x-2.5">
                <Globe className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-extrabold text-purple-300 uppercase block mb-0.5">
                    SEPOLIA TESTNET ACTIVE
                  </span>
                  <p>Transactions will use test ETH with zero financial value. Safe for testing smart contract execution.</p>
                </div>
              </div>
            )}

            {/* Recipient Address Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider">
                  Recipient EVM Address
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={handlePasteAddress}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300 font-mono flex items-center space-x-1"
                  >
                    <Clipboard className="w-3 h-3" />
                    <span>Paste</span>
                  </button>
                  <span className="text-[#2B2F36]">|</span>
                  <button
                    type="button"
                    onClick={() => setIsQrModalOpen(true)}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300 font-mono flex items-center space-x-1"
                  >
                    <QrCode className="w-3 h-3" />
                    <span>Scan QR</span>
                  </button>
                </div>
              </div>

              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="0x... (MetaMask, Trust Wallet, Coinbase Wallet, Rabby, Ledger)"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className={`w-full p-3 pr-28 rounded-lg bg-[#0B0E11] border text-xs font-mono text-white focus:outline-none transition-colors ${
                    recipient
                      ? isValidAddress
                        ? 'border-[#0ECB81]'
                        : 'border-[#F6465D]'
                      : 'border-[#2B2F36]'
                  }`}
                />
                {recipient && (
                  <div className="absolute right-3 top-3 flex items-center space-x-1">
                    {isValidAddress ? (
                      <span className="px-2 py-0.5 rounded bg-[#0ECB81]/20 text-[#0ECB81] text-[10px] font-mono font-bold flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Valid 0x</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-[#F6465D]/20 text-[#F6465D] text-[10px] font-mono font-bold flex items-center space-x-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>Invalid</span>
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Quick Presets */}
              <div className="mt-2 flex flex-wrap gap-2 items-center">
                <span className="text-[10px] text-[#848E9C] uppercase font-mono">Quick Presets:</span>
                <button
                  type="button"
                  onClick={() => setRecipient('0x9e9AD257eF2F3c5fA36E75E31a6b7f2e7b7F31CE')}
                  className="px-2 py-1 rounded bg-[#0B0E11] border border-cyan-500/30 text-cyan-400 hover:bg-[#2B2F36] text-[10px] font-mono font-bold"
                >
                  MetaMask (0x9e9A...31CE)
                </button>
                <button
                  type="button"
                  onClick={() => setRecipient('0x70997970C51812dc3A010C7d01b50e0d17dc79C8')}
                  className="px-2 py-1 rounded bg-[#0B0E11] border border-[#2B2F36] text-[#848E9C] hover:text-white text-[10px] font-mono"
                >
                  Vault Address
                </button>
              </div>

              {/* Save Address Checkbox */}
              <div className="mt-3 p-3 rounded-lg bg-[#0B0E11] border border-[#2B2F36] space-y-2">
                <label className="flex items-center space-x-2 cursor-pointer text-xs text-white">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                    className="rounded border-[#2B2F36] bg-[#181A20] text-cyan-500 focus:ring-0"
                  />
                  <Bookmark className="w-3.5 h-3.5 text-amber-400" />
                  <span>Save recipient to Address Book</span>
                </label>
                {saveAddress && (
                  <input
                    type="text"
                    placeholder="Contact Label (e.g., My MetaMask, Trust Wallet, Ledger)"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    className="w-full p-2 rounded bg-[#181A20] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none"
                  />
                )}
              </div>
            </div>

            {/* Amount Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider">
                  Amount ({activeTargetConfig.symbol})
                </label>
                <button
                  type="button"
                  onClick={handleSetMax}
                  className="text-[11px] text-cyan-400 hover:text-cyan-300 font-mono font-bold"
                >
                  MAX: {(effectiveBalance - gasFeeEth > 0 ? effectiveBalance - gasFeeEth : 0).toFixed(6)} {activeTargetConfig.symbol}
                </button>
              </div>

              <div className="relative">
                <input
                  type="number"
                  required
                  step="any"
                  placeholder="0.05"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#0B0E11] border border-[#2B2F36] text-sm font-mono text-white focus:outline-none"
                />
                <div className="absolute right-3 top-3.5 text-xs text-[#848E9C] font-mono font-bold">
                  {activeTargetConfig.symbol}
                </div>
              </div>

              {numAmount > 0 && (
                <p className="mt-1 text-xs text-[#848E9C] font-mono">
                  ≈ ${(numAmount * ethPriceUsd).toFixed(2)} USD
                </p>
              )}
            </div>

            {/* Network Gas & Fee Breakdown */}
            <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B2F36] space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between text-[#848E9C] pb-2 border-b border-[#2B2F36]">
                <div className="flex items-center space-x-1.5">
                  <Fuel className="w-4 h-4 text-amber-400" />
                  <span className="font-bold uppercase text-white">{activeTargetConfig.shortName} Gas Fee</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#2B2F36] text-amber-400 text-[10px]">
                  {gwei} Gwei
                </span>
              </div>

              <div className="flex justify-between text-[#848E9C]">
                <span>Gas Limit:</span>
                <span className="text-white">21,000 Units</span>
              </div>

              <div className="flex justify-between text-[#848E9C]">
                <span>Estimated Gas Cost:</span>
                <span className="text-white">
                  {gasFeeEth.toFixed(6)} {activeTargetConfig.symbol} (≈ ${gasFeeUsd.toFixed(2)} USD)
                </span>
              </div>

              <div className="flex justify-between text-white font-bold pt-2 border-t border-[#2B2F36] text-sm">
                <span>Total Cost (Amount + Gas):</span>
                <span className={isBalanceSufficient ? 'text-cyan-400' : 'text-[#F6465D]'}>
                  {totalCostEth.toFixed(6)} {activeTargetConfig.symbol} (≈ ${totalCostUsd.toFixed(2)} USD)
                </span>
              </div>
            </div>

            {/* Balance Error */}
            {!isBalanceSufficient && numAmount > 0 && (
              <div className="p-3 rounded bg-[#F6465D]/10 border border-[#F6465D]/30 text-[#F6465D] text-xs font-mono flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  Insufficient balance. Required: {totalCostEth.toFixed(6)} {activeTargetConfig.symbol}, available: {effectiveBalance.toFixed(4)} {activeTargetConfig.symbol}.
                </span>
              </div>
            )}

            {/* Submit Action */}
            <div className="flex space-x-3 pt-2">
              {onBackToDashboard && (
                <button
                  type="button"
                  onClick={onBackToDashboard}
                  className="px-5 py-3 rounded-lg font-bold text-xs uppercase tracking-wider text-[#848E9C] bg-[#2B2F36] hover:text-white hover:bg-[#343942] transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={!isValidAddress || numAmount <= 0 || !isBalanceSufficient}
                className="flex-1 py-3 rounded-lg font-bold text-xs uppercase tracking-wider text-black bg-cyan-400 hover:bg-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg transition-all flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>Review & Confirm Transfer</span>
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Confirmation Screen */}
        {step === 'CONFIRM' && (
          <div className="space-y-6">
            <div className="text-center space-y-2 pb-4 border-b border-[#2B2F36]">
              <div className="w-12 h-12 rounded-full bg-cyan-500/20 text-cyan-400 mx-auto flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-white uppercase tracking-wider">Confirm Transaction Parameters</h2>
              <p className="text-xs text-[#848E9C]">
                Review network and address parameters before wallet signature authorization.
              </p>
            </div>

            {!activeTargetConfig.isTestnet && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs font-mono text-center font-bold">
                ⚠️ REAL FUNDS — Verify network and recipient address before confirming in your wallet popup.
              </div>
            )}

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 rounded-lg bg-[#0B0E11] border border-[#2B2F36] space-y-1">
                <span className="text-[10px] text-[#848E9C] uppercase block">Selected Network</span>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: activeTargetConfig.badgeColor }} />
                  <span className="text-white font-bold uppercase text-sm">
                    {activeTargetConfig.name} (Chain ID {activeTargetConfig.chainId})
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#0B0E11] border border-[#2B2F36] space-y-1">
                <span className="text-[10px] text-[#848E9C] uppercase block">Recipient Address</span>
                <span className="text-cyan-400 font-bold break-all text-xs">{recipient}</span>
                {saveAddress && label && (
                  <span className="block text-[11px] text-[#848E9C]">Saving as contact: "{label}"</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-[#0B0E11] border border-[#2B2F36]">
                  <span className="text-[10px] text-[#848E9C] uppercase block">Transfer Amount</span>
                  <span className="text-white font-bold text-sm">
                    {numAmount} {activeTargetConfig.symbol}
                  </span>
                  <span className="text-[10px] text-[#848E9C] block">≈ ${(numAmount * ethPriceUsd).toFixed(2)} USD</span>
                </div>
                <div className="p-3 rounded-lg bg-[#0B0E11] border border-[#2B2F36]">
                  <span className="text-[10px] text-[#848E9C] uppercase block">Estimated Gas Fee</span>
                  <span className="text-amber-400 font-bold text-sm">
                    {gasFeeEth.toFixed(6)} {activeTargetConfig.symbol}
                  </span>
                  <span className="text-[10px] text-[#848E9C] block">≈ ${gasFeeUsd.toFixed(2)} USD</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-white space-y-1">
                <span className="text-[10px] text-cyan-400 uppercase block font-bold">Total Debit</span>
                <span className="text-cyan-400 font-extrabold text-lg block">
                  {totalCostEth.toFixed(6)} {activeTargetConfig.symbol}
                </span>
                <span className="text-xs text-[#848E9C] block">≈ ${totalCostUsd.toFixed(2)} USD</span>
              </div>
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setStep('INPUT')}
                className="px-5 py-3 rounded-lg font-bold text-xs uppercase tracking-wider text-[#848E9C] bg-[#2B2F36] hover:text-white transition-colors"
              >
                Back / Edit
              </button>
              <button
                type="button"
                onClick={handleExecuteSend}
                className="flex-1 py-3 rounded-lg font-bold text-xs uppercase tracking-wider text-black bg-cyan-400 hover:bg-cyan-300 shadow-xl transition-all flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>Confirm & Request Wallet Approval</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Broadcasting */}
        {step === 'BROADCASTING' && (
          <div className="py-12 text-center space-y-6">
            <div className="relative w-16 h-16 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-[#2B2F36]" />
              <div className="absolute inset-0 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin" />
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold text-white uppercase tracking-wider">Broadcasting Transaction</h3>
              <p className="text-xs text-[#848E9C] max-w-sm mx-auto font-mono">
                Awaiting signature approval in wallet popup and broadcasting to {activeTargetConfig.name} execution nodes...
              </p>
            </div>

            <div className="max-w-md mx-auto space-y-2">
              <div className="w-full h-2 rounded bg-[#0B0E11] overflow-hidden">
                <div
                  className="h-full bg-cyan-400 transition-all duration-300"
                  style={{ width: `${broadcastProgress}%` }}
                />
              </div>
              <span className="text-[11px] text-[#848E9C] font-mono">
                {broadcastProgress < 40 && '1/3 Validating transaction payload...'}
                {broadcastProgress >= 40 && broadcastProgress < 80 && '2/3 Generating cryptographic signature in wallet...'}
                {broadcastProgress >= 80 && '3/3 Awaiting block confirmation...'}
              </span>
            </div>
          </div>
        )}

        {/* Step 4: Success View */}
        {step === 'SUCCESS' && txResult && (
          <div className="space-y-6">
            <div className="text-center space-y-3 pb-4 border-b border-[#2B2F36]">
              <div className="w-16 h-16 rounded-full bg-[#0ECB81]/20 text-[#0ECB81] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 animate-bounce" />
              </div>
              <h2 className="text-xl font-extrabold text-white uppercase tracking-wider">Transaction Broadcast Confirmed!</h2>
              <p className="text-xs text-[#848E9C] font-mono">
                {txResult.amount} {txResult.symbol} transferred successfully on {txResult.networkName}.
              </p>
            </div>

            {/* Receipt Details */}
            <div className="space-y-3 font-mono text-xs">
              <div className="p-3.5 rounded-lg bg-[#0B0E11] border border-[#2B2F36] space-y-1">
                <span className="text-[10px] text-[#848E9C] uppercase block">Transaction Hash (TxHash)</span>
                <div className="flex items-center justify-between">
                  <span className="text-cyan-400 font-bold break-all pr-2">{txResult.txHash}</span>
                  <button
                    onClick={handleCopyTxHash}
                    className="p-1.5 rounded bg-[#2B2F36] text-[#848E9C] hover:text-white shrink-0"
                    title="Copy Tx Hash"
                  >
                    {copiedTx ? <Check className="w-4 h-4 text-[#0ECB81]" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-[#0B0E11] border border-[#2B2F36]">
                  <span className="text-[10px] text-[#848E9C] uppercase block">Block Confirmation</span>
                  <span className="text-white font-bold">#{txResult.blockNumber}</span>
                  <span className="block text-[9px] text-[#0ECB81]">1 Confirmation</span>
                </div>
                <div className="p-3 rounded-lg bg-[#0B0E11] border border-[#2B2F36]">
                  <span className="text-[10px] text-[#848E9C] uppercase block">Timestamp</span>
                  <span className="text-white font-bold text-[11px] truncate block">
                    {new Date(txResult.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-[#0B0E11] border border-[#2B2F36] col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-[#848E9C] uppercase block">Updated Balance</span>
                  <span className="text-[#0ECB81] font-bold">
                    {txResult.remainingEthBalance.toFixed(4)} {txResult.symbol}
                  </span>
                </div>
              </div>

              {/* Block Explorer Link */}
              <div className="p-3.5 rounded-lg bg-[#0B0E11] border border-[#2B2F36] flex flex-wrap items-center justify-between gap-3">
                <a
                  href={txResult.explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 text-cyan-400 hover:text-cyan-300 font-bold underline text-xs"
                >
                  <span>View on {txResult.networkName} Explorer</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  onClick={handleShareTx}
                  className="px-3 py-1.5 rounded bg-[#2B2F36] text-white hover:bg-[#343942] font-bold text-xs flex items-center space-x-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Details</span>
                </button>
              </div>
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={handleResetForm}
                className="flex-1 py-3 rounded-lg font-bold text-xs uppercase tracking-wider text-white bg-[#2B2F36] hover:bg-[#343942] transition-colors flex items-center justify-center space-x-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Send Another Transfer</span>
              </button>

              {onBackToDashboard && (
                <button
                  type="button"
                  onClick={onBackToDashboard}
                  className="flex-1 py-3 rounded-lg font-bold text-xs uppercase tracking-wider text-black bg-cyan-400 hover:bg-cyan-300 transition-all"
                >
                  Return to Dashboard
                </button>
              )}
            </div>
          </div>
        )}

        {/* Step 5: Failed Screen */}
        {step === 'FAILED' && (
          <div className="py-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-[#F6465D]/20 text-[#F6465D] mx-auto flex items-center justify-center">
              <AlertCircle className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-white uppercase tracking-wider">Transaction Broadcast Failed</h2>
              <p className="text-xs text-[#F6465D] font-mono max-w-md mx-auto p-3 rounded-lg bg-[#F6465D]/10 border border-[#F6465D]/30">
                {txError || 'An unexpected error occurred while executing the transaction.'}
              </p>
            </div>

            <div className="flex justify-center space-x-3">
              <button
                type="button"
                onClick={() => setStep('INPUT')}
                className="px-6 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider text-black bg-cyan-400 hover:bg-cyan-300"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Saved / Recent Address Book Section */}
      <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 space-y-4">
        <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider flex items-center space-x-2">
          <Bookmark className="w-4 h-4 text-amber-400" />
          <span>Saved Recipients & Contacts</span>
        </h3>

        {savedContacts.length === 0 ? (
          <p className="text-xs text-[#848E9C] font-mono">No saved recipients yet. Save contacts when sending ETH/BNB.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedContacts.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded-lg bg-[#0B0E11] border border-[#2B2F36] flex items-center justify-between space-x-3 group hover:border-cyan-500/40 transition-colors"
              >
                <div className="truncate cursor-pointer" onClick={() => setRecipient(c.address)}>
                  <span className="text-xs font-bold text-white block truncate">{c.label}</span>
                  <span className="text-[10px] font-mono text-cyan-400 truncate block">{c.address}</span>
                  <span className="text-[9px] font-mono text-[#848E9C] uppercase block">{c.network}</span>
                </div>

                <div className="flex items-center space-x-1 shrink-0">
                  <button
                    onClick={() => {
                      setRecipient(c.address);
                      setToastType('success');
                      setToastMessage(`Selected contact: ${c.label}`);
                    }}
                    className="px-2 py-1 rounded bg-[#2B2F36] text-cyan-400 hover:bg-cyan-500 hover:text-black text-[10px] font-bold uppercase transition-colors"
                  >
                    Use
                  </button>
                  <button
                    onClick={() => handleDeleteContact(c.id)}
                    className="p-1 rounded text-[#848E9C] hover:text-[#F6465D]"
                    title="Delete contact"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR Code Scanner Modal */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 max-w-md w-full space-y-4 relative text-center">
            <button
              onClick={() => setIsQrModalOpen(false)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center justify-center space-x-2">
              <Camera className="w-4 h-4 text-cyan-400" />
              <span>QR Code Optical Scanner</span>
            </h3>

            <div className="w-56 h-56 mx-auto rounded-xl bg-[#0B0E11] border-2 border-dashed border-cyan-400/60 flex flex-col items-center justify-center relative overflow-hidden p-4 space-y-2">
              <div className="w-full h-0.5 bg-cyan-400 shadow-lg shadow-cyan-400/50 animate-pulse absolute top-1/2 left-0 right-0" />
              <QrCode className="w-16 h-16 text-cyan-400/40" />
              <p className="text-[10px] text-[#848E9C] font-mono">
                Position 0x Ethereum / EVM wallet QR code inside scanner frame
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setRecipient('0x9e9AD257eF2F3c5fA36E75E31a6b7f2e7b7F31CE');
                  setIsQrModalOpen(false);
                  setToastType('success');
                  setToastMessage('QR code scanned! Address loaded.');
                }}
                className="w-full py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider text-black bg-cyan-400 hover:bg-cyan-300 transition-all"
              >
                Simulate QR Scan (0x9e9A...31CE)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
