import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WalletConnectProvider } from './context/WalletContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Pricing } from './pages/Pricing';
import { Contact } from './pages/Contact';
import { AuthPage } from './pages/AuthPage';
import { Dashboard } from './pages/Dashboard';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { SettingsPage } from './pages/SettingsPage';
import { SendEthPage } from './pages/SendEthPage';
import { GoogleDrivePage } from './pages/GoogleDrivePage';
import { TokensPage } from './pages/TokensPage';
import { PerpetualsPage } from './pages/PerpetualsPage';
import { NftsPage } from './pages/NftsPage';
import { DappsPage } from './pages/DappsPage';
import { ExplorerPage } from './pages/ExplorerPage';
import { ApiDocsPage } from './pages/ApiDocsPage';
import { AuditLogPage } from './pages/AuditLogPage';
import { SystemStatusPage } from './pages/SystemStatusPage';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('home');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'about':
        return <About />;
      case 'tokens':
        return <TokensPage onNavigateToSendEth={() => setActiveTab('send-eth')} />;
      case 'perpetuals':
        return <PerpetualsPage />;
      case 'nfts':
        return <NftsPage />;
      case 'dapps':
        return <DappsPage onNavigateTab={(tab) => setActiveTab(tab)} />;
      case 'explorer':
        return <ExplorerPage />;
      case 'api-docs':
        return <ApiDocsPage />;
      case 'audit-log':
        return user ? <AuditLogPage /> : <Home onOpenAuth={handleOpenAuth} setActiveTab={setActiveTab} />;
      case 'system-status':
        return <SystemStatusPage />;
      case 'pricing':
        return <Pricing />;
      case 'contact':
        return <Contact />;
      case 'dashboard':
        return user ? (
          <Dashboard onNavigate={(tab) => setActiveTab(tab)} />
        ) : (
          <Home onOpenAuth={handleOpenAuth} setActiveTab={setActiveTab} />
        );
      case 'customer-dashboard':
        return user ? (
          <CustomerDashboard onNavigate={(tab) => setActiveTab(tab)} />
        ) : (
          <Home onOpenAuth={handleOpenAuth} setActiveTab={setActiveTab} />
        );
      case 'send-eth':
        return user ? (
          <SendEthPage onBackToDashboard={() => setActiveTab('dashboard')} />
        ) : (
          <Home onOpenAuth={handleOpenAuth} setActiveTab={setActiveTab} />
        );
      case 'drive':
        return user ? (
          <GoogleDrivePage onBackToDashboard={() => setActiveTab('dashboard')} />
        ) : (
          <GoogleDrivePage />
        );
      case 'admin':
        return user && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') ? (
          <AdminDashboard />
        ) : (
          <Home onOpenAuth={handleOpenAuth} setActiveTab={setActiveTab} />
        );
      case 'settings':
        return user ? <SettingsPage /> : <Home onOpenAuth={handleOpenAuth} setActiveTab={setActiveTab} />;
      case 'home':
      default:
        return <Home onOpenAuth={handleOpenAuth} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E11] text-[#EAECEF] flex flex-col font-sans selection:bg-cyan-500 selection:text-black transition-colors">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={handleOpenAuth}
      />

      <main className="flex-1">
        {renderActiveView()}
      </main>

      <Footer setActiveTab={setActiveTab} />

      {/* Global Auth Modal */}
      {isAuthOpen && (
        <AuthPage
          initialMode={authMode}
          onClose={() => setIsAuthOpen(false)}
          onSuccess={() => {
            if (activeTab === 'home') setActiveTab('dashboard');
          }}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WalletConnectProvider>
          <AppContent />
        </WalletConnectProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
