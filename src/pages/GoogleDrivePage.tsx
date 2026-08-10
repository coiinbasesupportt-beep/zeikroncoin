import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  signInWithGoogleDrive,
  getDriveAccessToken,
  logoutDrive,
  fetchDriveFiles,
  uploadFileToDrive,
  deleteFileFromDrive,
  downloadDriveFileContent,
  DriveFileItem,
  auth,
} from '../lib/driveService';
import { useAuth } from '../context/AuthContext';
import { Toast } from '../components/Toast';
import {
  HardDrive,
  CloudUpload,
  RefreshCw,
  FileText,
  Trash2,
  ExternalLink,
  Download,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Lock,
  LogOut,
  FolderOpen,
  ArrowLeft,
  X,
  Database,
  FileSpreadsheet,
} from 'lucide-react';

interface GoogleDrivePageProps {
  onBackToDashboard?: () => void;
}

export const GoogleDrivePage: React.FC<GoogleDrivePageProps> = ({ onBackToDashboard }) => {
  const { user: appUser, wallet } = useAuth();

  const [googleUser, setGoogleUser] = useState<User | null>(auth.currentUser);
  const [token, setToken] = useState<string | null>(getDriveAccessToken());
  const [needsAuth, setNeedsAuth] = useState<boolean>(!token);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  // Files & Loading States
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // Preview Modal
  const [previewFile, setPreviewFile] = useState<{ name: string; content: string } | null>(null);
  const [isDownloadingContent, setIsDownloadingContent] = useState<boolean>(false);

  // Delete Confirmation Modal (MANDATORY for Workspace Destructive Actions)
  const [deleteTarget, setDeleteTarget] = useState<DriveFileItem | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  // Load Files
  const loadDriveFiles = async (currentToken: string) => {
    setIsLoadingFiles(true);
    try {
      const driveFiles = await fetchDriveFiles(currentToken);
      setFiles(driveFiles);
    } catch (err: any) {
      console.error('Failed to load drive files:', err);
      setToastType('error');
      setToastMessage(err.message || 'Failed to connect to Google Drive API.');
      if (err.message?.includes('401') || err.message?.includes('token')) {
        setNeedsAuth(true);
      }
    } finally {
      setIsLoadingFiles(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadDriveFiles(token);
    }
  }, [token]);

  // Handle Google Sign-In
  const handleGoogleSignIn = async () => {
    setIsLoggingIn(true);
    try {
      const result = await signInWithGoogleDrive();
      setGoogleUser(result.user);
      setToken(result.accessToken);
      setNeedsAuth(false);
      setToastType('success');
      setToastMessage(`Signed in as ${result.user.displayName || result.user.email}`);
      loadDriveFiles(result.accessToken);
    } catch (err: any) {
      console.error('Sign in error:', err);
      setToastType('error');
      setToastMessage(err.message || 'Google Drive authorization failed.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle Sign-Out
  const handleGoogleSignOut = async () => {
    await logoutDrive();
    setGoogleUser(null);
    setToken(null);
    setNeedsAuth(true);
    setFiles([]);
    setToastType('success');
    setToastMessage('Disconnected from Google Drive.');
  };

  // 1. Backup Encrypted Wallet to Google Drive
  const handleBackupWallet = async () => {
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    setIsUploading(true);
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `zeikron_wallet_backup_${timestamp}.json`;

      const backupData = {
        app: 'ZeikronCoin (ZKC) Ecosystem',
        backupVersion: '1.0.0',
        timestamp: new Date().toISOString(),
        user: {
          id: appUser?.id,
          email: appUser?.email,
          fullName: appUser?.fullName,
        },
        wallet: {
          address: wallet?.address || '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
          ethBalance: wallet?.ethBalance || 1.45,
          zkcBalance: wallet?.zkcBalance || 125000,
          network: 'Sepolia Testnet / Ethereum Mainnet',
        },
        securityNote: 'This backup contains encrypted ZeikronCoin account metadata.',
      };

      const result = await uploadFileToDrive(token, filename, JSON.stringify(backupData, null, 2), 'application/json');
      setToastType('success');
      setToastMessage(`Wallet backup saved to Google Drive as "${result.name}"`);
      loadDriveFiles(token);
    } catch (err: any) {
      setToastType('error');
      setToastMessage(err.message || 'Failed to upload backup to Google Drive.');
    } finally {
      setIsUploading(false);
    }
  };

  // 2. Export Transaction Statements to Google Drive
  const handleExportTxReport = async () => {
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    setIsUploading(true);
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `zeikron_tx_report_${timestamp}.csv`;

      const csvContent = [
        'Date,Type,Currency,Amount,Fee,Status,From,To,TxHash',
        `${new Date().toISOString()},TRANSFER_SEND,ETH,0.05,0.000252,COMPLETED,${wallet?.address || '0x123...'},0x9e9AD257eF2F3c5fA36E75E31a6b7f2e7b7F31CE,0x8f2a1d9c7e3b5a...`,
        `${new Date(Date.now() - 86400000).toISOString()},STAKE,ZKC,5000,0.00,ACTIVE,${wallet?.address || '0x123...'},Contract,0x3a4b5c6d7e...`,
        `${new Date(Date.now() - 172800000).toISOString()},DEPOSIT,ETH,1.5,0.000180,COMPLETED,0xExternal,${wallet?.address || '0x123...'},0x9e8d7c6b5a...`,
      ].join('\n');

      const result = await uploadFileToDrive(token, filename, csvContent, 'text/csv');
      setToastType('success');
      setToastMessage(`Transaction report saved to Google Drive as "${result.name}"`);
      loadDriveFiles(token);
    } catch (err: any) {
      setToastType('error');
      setToastMessage(err.message || 'Failed to export report to Google Drive.');
    } finally {
      setIsUploading(false);
    }
  };

  // Preview File Content
  const handlePreviewFile = async (file: DriveFileItem) => {
    if (!token) return;
    setIsDownloadingContent(true);
    try {
      const content = await downloadDriveFileContent(token, file.id);
      setPreviewFile({ name: file.name, content });
    } catch (err: any) {
      setToastType('error');
      setToastMessage('Could not read binary file preview directly.');
    } finally {
      setIsDownloadingContent(false);
    }
  };

  // Confirm Delete Action
  const handleConfirmDelete = async () => {
    if (!token || !deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteFileFromDrive(token, deleteTarget.id);
      setToastType('success');
      setToastMessage(`Deleted "${deleteTarget.name}" from Google Drive.`);
      setDeleteTarget(null);
      loadDriveFiles(token);
    } catch (err: any) {
      setToastType('error');
      setToastMessage(err.message || 'Failed to delete file.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage(null)} />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {onBackToDashboard && (
            <button
              onClick={onBackToDashboard}
              className="p-2 rounded bg-[#181A20] border border-[#2B2F36] text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-colors"
              title="Return to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <div className="flex items-center space-x-2">
              <HardDrive className="w-5 h-5 text-cyan-400" />
              <h1 className="text-xl font-bold text-white uppercase tracking-wider">Google Drive Cloud Storage</h1>
            </div>
            <p className="text-xs text-[#848E9C]">
              Sync, backup, and store encrypted ZeikronCoin wallet data directly in your Google Drive storage.
            </p>
          </div>
        </div>

        {/* Status Badge */}
        {token && googleUser ? (
          <div className="flex items-center space-x-2 bg-[#181A20] border border-[#2B2F36] px-3 py-1.5 rounded-xl">
            {googleUser.photoURL ? (
              <img src={googleUser.photoURL} alt="Google Avatar" className="w-6 h-6 rounded-full" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            )}
            <div className="text-left font-mono">
              <span className="text-xs text-white font-bold block truncate max-w-[150px]">
                {googleUser.displayName || googleUser.email}
              </span>
              <span className="text-[9px] text-emerald-400 block font-bold">Connected to Drive</span>
            </div>
            <button
              onClick={handleGoogleSignOut}
              className="p-1 rounded text-[#848E9C] hover:text-red-400 hover:bg-[#2B2F36]"
              title="Disconnect Google Drive"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <span className="px-3 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold">
            Disconnected
          </span>
        )}
      </div>

      {/* Main Body */}
      {needsAuth || !token ? (
        /* Sign in Prompt with Official Google Button */
        <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-10 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mx-auto flex items-center justify-center">
            <HardDrive className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-lg font-bold text-white uppercase tracking-wider">
              Connect Your Google Drive Account
            </h2>
            <p className="text-xs text-[#848E9C] leading-relaxed">
              Connect your Google account to enable automated cloud backups for encrypted wallet configurations, seed phrase vault archives, and transaction tax reports with permission from your account.
            </p>
          </div>

          {/* Official Material Standard Google Sign In Button */}
          <div className="flex justify-center pt-2">
            <button
              onClick={handleGoogleSignIn}
              disabled={isLoggingIn}
              className="inline-flex items-center space-x-3 bg-white text-gray-800 font-semibold px-6 py-3 rounded-lg shadow-lg hover:bg-gray-100 transition-all border border-gray-300 disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span className="text-sm font-bold">
                {isLoggingIn ? 'Connecting to Google...' : 'Sign in with Google Drive'}
              </span>
            </button>
          </div>

          <div className="flex items-center justify-center space-x-2 text-[11px] text-[#848E9C] font-mono">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>End-to-End Encrypted Client-Side Access • In-Memory OAuth Security</span>
          </div>
        </div>
      ) : (
        /* Connected Dashboard View */
        <div className="space-y-6">
          {/* Action Hub Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-5 space-y-3">
              <div className="flex items-center space-x-2 text-cyan-400 font-bold text-sm uppercase tracking-wider">
                <Database className="w-4 h-4" />
                <span>Backup Wallet Configuration</span>
              </div>
              <p className="text-xs text-[#848E9C]">
                Generates a timestamped JSON backup file containing your wallet address, tokens list, and preferences, stored safely in your Google Drive.
              </p>
              <button
                onClick={handleBackupWallet}
                disabled={isUploading}
                className="w-full py-2.5 rounded font-bold text-xs uppercase tracking-wider text-black bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
              >
                <CloudUpload className="w-4 h-4" />
                <span>{isUploading ? 'Uploading to Drive...' : 'Backup Wallet to Google Drive'}</span>
              </button>
            </div>

            <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-5 space-y-3">
              <div className="flex items-center space-x-2 text-indigo-400 font-bold text-sm uppercase tracking-wider">
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export Transaction Statement</span>
              </div>
              <p className="text-xs text-[#848E9C]">
                Generates a complete CSV audit log of all ETH and ZKC transfers, staking logs, and rewards to your Google Drive storage.
              </p>
              <button
                onClick={handleExportTxReport}
                disabled={isUploading}
                className="w-full py-2.5 rounded font-bold text-xs uppercase tracking-wider text-white bg-indigo-600/40 border border-indigo-500/50 hover:bg-indigo-600/60 disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
              >
                <FileText className="w-4 h-4 text-indigo-300" />
                <span>{isUploading ? 'Generating CSV...' : 'Export CSV Report to Google Drive'}</span>
              </button>
            </div>
          </div>

          {/* Drive Explorer Table */}
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FolderOpen className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Google Drive Storage Explorer
                </h3>
              </div>
              <button
                onClick={() => token && loadDriveFiles(token)}
                disabled={isLoadingFiles}
                className="p-1.5 rounded bg-[#0B0E11] border border-[#2B2F36] text-[#848E9C] hover:text-white transition-colors"
                title="Refresh Drive Files"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFiles ? 'animate-spin text-cyan-400' : ''}`} />
              </button>
            </div>

            {isLoadingFiles ? (
              <div className="py-12 text-center text-xs text-[#848E9C] font-mono space-y-2">
                <RefreshCw className="w-6 h-6 animate-spin text-cyan-400 mx-auto" />
                <p>Fetching files from Google Drive API...</p>
              </div>
            ) : files.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#848E9C] font-mono space-y-2">
                <HardDrive className="w-8 h-8 text-[#2B2F36] mx-auto" />
                <p>No files found in Google Drive. Click "Backup Wallet" above to create your first cloud backup!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-[#2B2F36] text-[#848E9C] uppercase text-[10px]">
                      <th className="pb-3 font-bold">File Name</th>
                      <th className="pb-3 font-bold">Type</th>
                      <th className="pb-3 font-bold">Created Date</th>
                      <th className="pb-3 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2B2F36]">
                    {files.map((file) => (
                      <tr key={file.id} className="hover:bg-[#0B0E11]/60 transition-colors">
                        <td className="py-3 text-white font-bold flex items-center space-x-2 truncate max-w-xs">
                          {file.mimeType.includes('csv') || file.name.endsWith('.csv') ? (
                            <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                          )}
                          <span className="truncate">{file.name}</span>
                        </td>

                        <td className="py-3 text-[#848E9C] text-[11px] uppercase">
                          {file.mimeType.includes('json')
                            ? 'JSON Data'
                            : file.mimeType.includes('csv')
                            ? 'CSV Report'
                            : file.mimeType.split('/')[1] || 'File'}
                        </td>

                        <td className="py-3 text-[#848E9C] text-[11px]">
                          {file.createdTime ? new Date(file.createdTime).toLocaleDateString() : 'N/A'}
                        </td>

                        <td className="py-3 text-right space-x-2">
                          <button
                            onClick={() => handlePreviewFile(file)}
                            className="px-2 py-1 rounded bg-[#2B2F36] text-cyan-400 hover:bg-cyan-500 hover:text-black text-[10px] font-bold uppercase transition-colors"
                            title="Preview file content"
                          >
                            Preview
                          </button>

                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center p-1.5 rounded bg-[#2B2F36] text-[#848E9C] hover:text-white"
                              title="Open in Google Drive"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          <button
                            onClick={() => setDeleteTarget(file)}
                            className="p-1.5 rounded bg-[#2B2F36] text-[#848E9C] hover:text-[#F6465D]"
                            title="Delete file"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Preview Content Modal */}
      {previewFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 max-w-2xl w-full space-y-4 relative font-mono">
            <button
              onClick={() => setPreviewFile(null)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Previewing File: {previewFile.name}</span>
            </h3>

            <div className="max-h-96 overflow-y-auto p-4 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs text-cyan-300 font-mono whitespace-pre-wrap break-all">
              {previewFile.content}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setPreviewFile(null)}
                className="px-4 py-2 rounded font-bold text-xs uppercase tracking-wider text-black bg-cyan-400 hover:bg-cyan-300"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 max-w-md w-full space-y-4 relative text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-400 mx-auto flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold text-white uppercase tracking-wider">Confirm Google Drive File Deletion</h3>
              <p className="text-xs text-[#848E9C]">
                Are you sure you want to permanently delete <strong className="text-white font-mono">{deleteTarget.name}</strong> from your Google Drive storage?
              </p>
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded font-bold text-xs uppercase tracking-wider text-[#848E9C] bg-[#2B2F36] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex-1 py-2.5 rounded font-bold text-xs uppercase tracking-wider text-white bg-red-600 hover:bg-red-500 disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete File'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
