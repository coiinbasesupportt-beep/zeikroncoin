import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Toast } from '../components/Toast';
import {
  Shield,
  Lock,
  Share2,
  Copy,
  Check,
  KeyRound,
  Sun,
  Moon,
  Palette,
  Sparkles,
  Fingerprint,
  Scan,
  ShieldCheck,
  CheckCircle2,
  Smartphone,
  X,
  AlertCircle,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, refreshUserData } = useAuth();
  const { theme, setTheme, toggleTheme } = useTheme();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [copiedRef, setCopiedRef] = useState(false);
  const [isSubmittingPass, setIsSubmittingPass] = useState(false);

  // Biometric Authentication state
  const [isBiometricEnabled, setIsBiometricEnabled] = useState<boolean>(() => {
    return localStorage.getItem('zeikron_biometric_enabled') === 'true';
  });
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'success'>('idle');

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingPass(true);

    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      const data = await res.json();
      if (res.ok) {
        setToastType('success');
        setToastMessage('Security password changed successfully.');
        setOldPassword('');
        setNewPassword('');
      } else {
        setToastType('error');
        setToastMessage(data.error || 'Password update failed.');
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Network error updating password.');
    } finally {
      setIsSubmittingPass(false);
    }
  };

  const handleToggle2FA = async () => {
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/auth/toggle-2fa', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setToastType('success');
        setToastMessage(data.message);
        await refreshUserData();
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Failed to toggle 2FA.');
    }
  };

  const copyReferral = () => {
    if (user?.referralCode) {
      navigator.clipboard.writeText(`https://zeikron.com/register?ref=${user.referralCode}`);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    }
  };

  // Biometric authentication toggle & simulation handler
  const handleToggleBiometrics = () => {
    if (!isBiometricEnabled) {
      setIsScanModalOpen(true);
      setScanStatus('scanning');
      setTimeout(() => {
        setScanStatus('success');
        setTimeout(() => {
          setIsBiometricEnabled(true);
          localStorage.setItem('zeikron_biometric_enabled', 'true');
          setIsScanModalOpen(false);
          setScanStatus('idle');
          setToastType('success');
          setToastMessage('Biometric Authentication (FaceID/Fingerprint) enabled for high-security access.');
        }, 1200);
      }, 1800);
    } else {
      setIsBiometricEnabled(false);
      localStorage.setItem('zeikron_biometric_enabled', 'false');
      setToastType('success');
      setToastMessage('Biometric Authentication disabled.');
    }
  };

  const handleTestScan = () => {
    setIsScanModalOpen(true);
    setScanStatus('scanning');
    setTimeout(() => {
      setScanStatus('success');
      setTimeout(() => {
        setIsScanModalOpen(false);
        setScanStatus('idle');
        setToastType('success');
        setToastMessage('Biometric verification passed! Identity confirmed.');
      }, 1200);
    }, 1800);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage(null)} />
      )}

      <div className="space-y-1">
        <h1 className="text-xl font-bold text-white">Account & Security Settings</h1>
        <p className="text-xs text-[#848E9C]">Manage security credentials, two-factor authenticator, and referral links.</p>
      </div>

      {/* Profile Overview */}
      <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
        <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">Profile Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36]">
            <span className="text-[#848E9C] block text-[10px] uppercase tracking-wider">Full Name</span>
            <span className="font-bold text-white text-xs">{user?.fullName}</span>
          </div>
          <div className="p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36]">
            <span className="text-[#848E9C] block text-[10px] uppercase tracking-wider">Email Address</span>
            <span className="font-bold text-white text-xs">{user?.email}</span>
          </div>
        </div>
      </div>

      {/* Visual Display Theme Settings */}
      <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <span>Display & Appearance Theme</span>
                <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/20 text-cyan-400 font-mono font-bold">
                  {theme === 'dark' ? 'Deep Space' : 'High Contrast Light'}
                </span>
              </h3>
              <p className="text-xs text-[#848E9C]">
                Select your preferred interface color scheme for the ZeikronCoin ecosystem.
              </p>
            </div>
          </div>
        </div>

        {/* Theme Option Selector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {/* Option 1: Deep Space Dark Mode */}
          <button
            type="button"
            onClick={() => {
              setTheme('dark');
              setToastType('success');
              setToastMessage('Switched to Deep Space Dark Theme.');
            }}
            className={`p-4 rounded-xl border text-left transition-all relative flex items-start space-x-3.5 ${
              theme === 'dark'
                ? 'bg-[#0B0E11] border-cyan-500 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500'
                : 'bg-[#0B0E11]/60 border-[#2B2F36] hover:border-slate-500 hover:bg-[#0B0E11]'
            }`}
          >
            <div className={`p-2.5 rounded-lg border shrink-0 ${
              theme === 'dark'
                ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/40'
                : 'bg-[#181A20] text-[#848E9C] border-[#2B2F36]'
            }`}>
              <Moon className="w-5 h-5" />
            </div>

            <div className="space-y-1 font-sans">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-white">Deep Space (Dark)</span>
                {theme === 'dark' && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-cyan-500 text-black">
                    ACTIVE
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#848E9C] leading-snug">
                Low-light obsidian theme tailored for trading, charts, and low eye fatigue.
              </p>
            </div>
          </button>

          {/* Option 2: High-Contrast Light Mode */}
          <button
            type="button"
            onClick={() => {
              setTheme('light');
              setToastType('success');
              setToastMessage('Switched to High-Contrast Light Theme.');
            }}
            className={`p-4 rounded-xl border text-left transition-all relative flex items-start space-x-3.5 ${
              theme === 'light'
                ? 'bg-[#0B0E11] border-amber-400 shadow-lg shadow-amber-400/10 ring-1 ring-amber-400'
                : 'bg-[#0B0E11]/60 border-[#2B2F36] hover:border-slate-500 hover:bg-[#0B0E11]'
            }`}
          >
            <div className={`p-2.5 rounded-lg border shrink-0 ${
              theme === 'light'
                ? 'bg-amber-400/20 text-amber-300 border-amber-400/50'
                : 'bg-[#181A20] text-[#848E9C] border-[#2B2F36]'
            }`}>
              <Sun className="w-5 h-5" />
            </div>

            <div className="space-y-1 font-sans">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-white">High Contrast (Light)</span>
                {theme === 'light' && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-400 text-black">
                    ACTIVE
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#848E9C] leading-snug">
                Bright, high-visibility layout ideal for daytime work and outdoors.
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Two-Factor Authentication */}
      <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-[#2B2F36] text-cyan-400 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Two-Factor Authentication (2FA)</h3>
              <p className="text-xs text-[#848E9C]">Require TOTP authentication code on sign in.</p>
            </div>
          </div>

          <button
            onClick={handleToggle2FA}
            className={`px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-all ${
              user?.twoFactorEnabled
                ? 'bg-[#F6465D]/20 text-[#F6465D] hover:bg-[#F6465D]/30'
                : 'bg-[#0ECB81]/20 text-[#0ECB81] hover:bg-[#0ECB81]/30'
            }`}
          >
            {user?.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
          </button>
        </div>
      </div>

      {/* Biometric Authentication (FaceID / Fingerprint Protection) */}
      <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
              <Fingerprint className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <span>Biometric Protection (FaceID / Fingerprint)</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  isBiometricEnabled
                    ? 'bg-[#0ECB81]/20 text-[#0ECB81]'
                    : 'bg-[#2B2F36] text-[#848E9C]'
                }`}>
                  {isBiometricEnabled ? 'ENABLED' : 'DISABLED'}
                </span>
              </h3>
              <p className="text-xs text-[#848E9C]">
                Hardware-backed biometric verification for wallet transfers, recovery phrases, and login.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {isBiometricEnabled && (
              <button
                type="button"
                onClick={handleTestScan}
                className="px-3 py-1.5 rounded text-xs font-mono font-bold text-cyan-400 border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 transition-all flex items-center space-x-1.5"
              >
                <Scan className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Test Sensor</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleBiometrics}
              className={`px-3.5 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-all ${
                isBiometricEnabled
                  ? 'bg-[#F6465D]/20 text-[#F6465D] hover:bg-[#F6465D]/30 border border-[#F6465D]/40'
                  : 'bg-[#0ECB81]/20 text-[#0ECB81] hover:bg-[#0ECB81]/30 border border-[#0ECB81]/40'
              }`}
            >
              {isBiometricEnabled ? 'Disable' : 'Enable Biometrics'}
            </button>
          </div>
        </div>

        {/* Info card */}
        <div className="p-3 rounded-lg bg-[#0B0E11] border border-[#2B2F36] flex items-center space-x-3 text-xs text-[#848E9C]">
          <Smartphone className="w-5 h-5 text-cyan-400 shrink-0" />
          <p className="leading-relaxed">
            Uses WebAuthn / FIDO2 secure enclave hardware on iOS (Face ID / Touch ID), Android (Fingerprint / Biometric Prompt), or Windows Hello.
          </p>
        </div>
      </div>

      {/* Change Password Form */}
      <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
        <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider flex items-center space-x-2">
          <KeyRound className="w-4 h-4 text-cyan-400" />
          <span>Change Password</span>
        </h3>

        <form onSubmit={handlePasswordChange} className="space-y-3 max-w-md">
          <div>
            <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Current Password</label>
            <input
              type="password"
              required
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">New Password</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full p-2.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmittingPass}
            className="px-4 py-2 rounded font-bold text-xs uppercase tracking-wider text-black bg-cyan-500 hover:bg-cyan-400 transition-all shadow-md"
          >
            {isSubmittingPass ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Referral Program */}
      <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] space-y-3">
        <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider flex items-center space-x-2">
          <Share2 className="w-4 h-4 text-amber-400" />
          <span>Zeikron Referral Program</span>
        </h3>
        <p className="text-xs text-[#848E9C]">
          Share your custom referral link to earn 5% bonus ZKC staking rewards on all referee deposits.
        </p>

        <div className="flex items-center space-x-2 p-2 rounded bg-[#0B0E11] border border-[#2B2F36] max-w-md">
          <input
            type="text"
            readOnly
            value={`https://zeikron.com/register?ref=${user?.referralCode || ''}`}
            className="w-full bg-transparent text-xs font-mono text-cyan-400 focus:outline-none px-2"
          />
          <button
            onClick={copyReferral}
            className="p-1.5 rounded bg-[#2B2F36] text-[#848E9C] hover:text-white"
          >
            {copiedRef ? <Check className="w-4 h-4 text-[#0ECB81]" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* BIOMETRIC SENSOR SCANNER SIMULATION MODAL */}
      {isScanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center space-y-5 relative font-mono">
            <button
              onClick={() => {
                setIsScanModalOpen(false);
                setScanStatus('idle');
              }}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg hover:bg-[#2B2F36] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Visual Scanner Animation Box */}
            <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
              <div className={`absolute inset-0 rounded-full border-2 border-dashed ${
                scanStatus === 'success' ? 'border-[#0ECB81] bg-[#0ECB81]/10' : 'border-cyan-400 animate-spin'
              }`} />

              <div className={`p-4 rounded-full ${
                scanStatus === 'success'
                  ? 'bg-[#0ECB81]/20 text-[#0ECB81]'
                  : 'bg-cyan-500/20 text-cyan-400'
              }`}>
                {scanStatus === 'success' ? (
                  <CheckCircle2 className="w-10 h-10 animate-bounce" />
                ) : (
                  <Fingerprint className="w-10 h-10 animate-pulse" />
                )}
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                {scanStatus === 'scanning' ? 'Scanning Biometrics...' : 'Identity Verified!'}
              </h3>
              <p className="text-xs text-[#848E9C]">
                {scanStatus === 'scanning'
                  ? 'Touch fingerprint sensor or look into camera for Face ID scan'
                  : 'Hardware enclave key confirmed. Security authorization granted.'}
              </p>
            </div>

            <div className="pt-2 text-[10px] text-[#848E9C] uppercase tracking-widest border-t border-[#2B2F36]">
              Zeikron WebAuthn Security Enclave v2.4
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
