import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Headphones,
  MessageSquare,
  X,
  Send,
  Ticket,
  Search,
  HelpCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Bot,
  User as UserIcon,
  ChevronDown,
  ChevronUp,
  FileText,
  Mail,
  ShieldAlert,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

interface SupportMessage {
  id: string;
  sender: 'USER' | 'SUPPORT' | 'BOT';
  senderName: string;
  message: string;
  createdAt: string;
}

interface SupportTicket {
  id: string;
  ticketNumber: string;
  subject: string;
  category: string;
  priority: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  messages: SupportMessage[];
  createdAt: string;
  updatedAt: string;
}

interface CustomerSupportWidgetProps {
  onOpenAuth?: (mode: 'login' | 'register') => void;
  isOpenExternal?: boolean;
  onCloseExternal?: () => void;
}

const FAQ_ITEMS = [
  {
    q: 'How do I send ETH or ZKC to an external address?',
    a: 'Navigate to "Send ETH" or click "Send" on your Dashboard. Paste any valid 0x Ethereum address, enter the amount, select gas speed, and confirm with your account password.',
  },
  {
    q: 'What is ZeikronCoin (ZKC) contract address on Sepolia?',
    a: 'ZKC Sepolia Testnet Contract Address: 0x742d35Cc6634C0532925a3b844Bc454e4438f44e. You can add it directly to MetaMask or Rabby.',
  },
  {
    q: 'How do Staking Yield rewards work?',
    a: 'ZKC Staking offers up to 24.5% APY depending on lockup duration (Flexible, 30-Day, 90-Day, or 180-Day vault). Rewards accumulate daily.',
  },
  {
    q: 'How can I reset or backup my Web3 seed phrase?',
    a: 'Go to Settings > Backup Recovery Phrase. Re-enter your account credentials to view and safely store your encrypted 12-word seed mnemonic.',
  },
  {
    q: 'Is two-factor authentication (2FA) mandatory?',
    a: '2FA is highly recommended for all wallet transactions exceeding 1,000 ZKC or 1.0 ETH. You can enable TOTP Google Authenticator in Settings.',
  },
];

export const CustomerSupportWidget: React.FC<CustomerSupportWidgetProps> = ({
  onOpenAuth,
  isOpenExternal,
  onCloseExternal,
}) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'ticket' | 'my-tickets' | 'faq'>('chat');

  // Live Chat bot messages state
  const [chatMessages, setChatMessages] = useState<SupportMessage[]>([
    {
      id: 'bot-1',
      sender: 'BOT',
      senderName: 'Zeikron AI Concierge',
      message: 'Hello! Welcome to ZeikronCoin 24/7 Technical Support. How can I help you today?',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isBotTyping, setIsBotTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Ticket Form
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('WALLET');
  const [ticketPriority, setTicketPriority] = useState('MEDIUM');
  const [ticketMessage, setTicketMessage] = useState('');
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);
  const [ticketSuccessMsg, setTicketSuccessMsg] = useState<string | null>(null);

  // My Tickets
  const [myTickets, setMyTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyInput, setReplyInput] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);

  // FAQ Search
  const [faqSearch, setFaqSearch] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  // Handle opening externally if prop changed
  useEffect(() => {
    if (isOpenExternal !== undefined) {
      setIsOpen(isOpenExternal);
    }
  }, [isOpenExternal]);

  const handleClose = () => {
    setIsOpen(false);
    if (onCloseExternal) onCloseExternal();
  };

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isBotTyping]);

  // Fetch tickets if logged in and tab is my-tickets
  useEffect(() => {
    if (user && (activeTab === 'my-tickets' || isOpen)) {
      fetchMyTickets();
    }
  }, [user, activeTab, isOpen]);

  const fetchMyTickets = async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/support/tickets', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMyTickets(data.tickets || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle sending chat message to AI Support Concierge
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput.trim();
    const userMsg: SupportMessage = {
      id: `usr_${Date.now()}`,
      sender: 'USER',
      senderName: user ? user.fullName : 'Guest Explorer',
      message: userText,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setIsBotTyping(true);

    // AI bot response simulation
    setTimeout(() => {
      let botReply = "Thank you for reaching out! Our 24/7 security & support engineers are active. If you need account-specific assistance, you can also submit a formal ticket.";
      const lower = userText.toLowerCase();

      if (lower.includes('eth') || lower.includes('send') || lower.includes('transfer')) {
        botReply = "To send ETH or ZKC tokens to any wallet: Go to the 'Send ETH' page from the top navigation bar or Dashboard. Enter any valid 0x address, specify the amount, and confirm with your password.";
      } else if (lower.includes('stake') || lower.includes('yield') || lower.includes('apy')) {
        botReply = "ZKC Staking offers variable yields up to 24.5% APY. Visit the Staking Widget on your Dashboard to lock tokens in flexible or fixed vaults.";
      } else if (lower.includes('sepolia') || lower.includes('testnet') || lower.includes('contract')) {
        botReply = "ZeikronCoin runs on Ethereum Sepolia Testnet. Contract: 0x742d35Cc6634C0532925a3b844Bc454e4438f44e. Sepolia ETH can be obtained from standard faucets.";
      } else if (lower.includes('2fa') || lower.includes('password') || lower.includes('reset') || lower.includes('login')) {
        botReply = "Account security, password changes, and 2FA settings are managed in your Settings page. You can enable Google Authenticator anytime.";
      } else if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
        botReply = "Hello! How can I assist your ZeikronCoin ecosystem experience today?";
      }

      setChatMessages((prev) => [
        ...prev,
        {
          id: `bot_${Date.now()}`,
          sender: 'BOT',
          senderName: 'Zeikron AI Concierge',
          message: botReply,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setIsBotTyping(false);
    }, 1000);
  };

  // Create Ticket
  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      if (onOpenAuth) onOpenAuth('login');
      return;
    }

    if (!ticketSubject.trim() || !ticketMessage.trim()) return;

    setIsSubmittingTicket(true);
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: ticketSubject,
          category: ticketCategory,
          priority: ticketPriority,
          message: ticketMessage,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setTicketSuccessMsg(`Support Ticket ${data.ticket.ticketNumber} opened successfully!`);
        setTicketSubject('');
        setTicketMessage('');
        fetchMyTickets();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  // Reply to Ticket
  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyInput.trim() || !user) return;

    setIsSendingReply(true);
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: replyInput }),
      });

      if (res.ok) {
        const data = await res.json();
        setSelectedTicket(data.ticket);
        setReplyInput('');
        fetchMyTickets();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSendingReply(false);
    }
  };

  const filteredFaqs = FAQ_ITEMS.filter(
    (item) =>
      item.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
      item.a.toLowerCase().includes(faqSearch.toLowerCase())
  );

  return (
    <>
      {/* FLOATING CUSTOMER SUPPORT BUTTON (Bottom-Right) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 p-3.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-2xl shadow-cyan-500/30 hover:scale-105 active:scale-95 transition-all flex items-center space-x-2 group font-mono font-bold"
          title="Open 24/7 Customer Support & Help Desk"
        >
          <div className="relative">
            <Headphones className="w-5 h-5 text-black group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#0ECB81] ring-2 ring-black animate-pulse" />
          </div>
          <span className="hidden sm:inline text-xs uppercase tracking-wider text-black font-extrabold pr-1">
            24/7 Support
          </span>
        </button>
      )}

      {/* CUSTOMER SUPPORT MODAL / DRAWER */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:justify-end sm:pr-6 sm:pb-6 bg-black/60 backdrop-blur-sm animate-fade-in p-2 sm:p-0">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl shadow-2xl w-full max-w-lg h-[620px] max-h-[92vh] flex flex-col overflow-hidden text-[#EAECEF] font-sans relative">
            {/* Header */}
            <div className="p-4 bg-[#0B0E11] border-b border-[#2B2F36] flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center relative">
                  <Headphones className="w-5 h-5" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#0ECB81] ring-2 ring-[#0B0E11]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wide flex items-center space-x-2">
                    <span>Customer Support Desk</span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] bg-[#0ECB81]/20 text-[#0ECB81] font-mono font-bold">
                      ONLINE
                    </span>
                  </h3>
                  <p className="text-[11px] text-[#848E9C] font-mono">
                    24/7 Security, Wallet & Technical Assistance
                  </p>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="p-1.5 rounded-lg text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center justify-between bg-[#0B0E11]/80 px-3 py-2 border-b border-[#2B2F36] text-xs font-mono">
              <button
                onClick={() => setActiveTab('chat')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
                  activeTab === 'chat'
                    ? 'bg-cyan-500 text-black shadow-md'
                    : 'text-[#848E9C] hover:text-white'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Live Assistant</span>
              </button>

              <button
                onClick={() => setActiveTab('ticket')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
                  activeTab === 'ticket'
                    ? 'bg-cyan-500 text-black shadow-md'
                    : 'text-[#848E9C] hover:text-white'
                }`}
              >
                <Ticket className="w-3.5 h-3.5" />
                <span>New Ticket</span>
              </button>

              {user && (
                <button
                  onClick={() => setActiveTab('my-tickets')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
                    activeTab === 'my-tickets'
                      ? 'bg-cyan-500 text-black shadow-md'
                      : 'text-[#848E9C] hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>My Tickets ({myTickets.length})</span>
                </button>
              )}

              <button
                onClick={() => setActiveTab('faq')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
                  activeTab === 'faq'
                    ? 'bg-cyan-500 text-black shadow-md'
                    : 'text-[#848E9C] hover:text-white'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>FAQs</span>
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* TAB 1: LIVE CHAT ASSISTANT */}
              {activeTab === 'chat' && (
                <div className="h-full flex flex-col justify-between space-y-3 font-mono">
                  {/* Messages Feed */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[380px]">
                    {chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex items-start space-x-2.5 ${
                          msg.sender === 'USER' ? 'flex-row-reverse space-x-reverse' : ''
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            msg.sender === 'USER'
                              ? 'bg-cyan-500 text-black'
                              : 'bg-[#2B2F36] text-cyan-400 border border-cyan-500/30'
                          }`}
                        >
                          {msg.sender === 'USER' ? (
                            <UserIcon className="w-4 h-4" />
                          ) : (
                            <Bot className="w-4 h-4" />
                          )}
                        </div>

                        <div
                          className={`p-3 rounded-2xl max-w-[80%] text-xs leading-relaxed ${
                            msg.sender === 'USER'
                              ? 'bg-cyan-500 text-black font-semibold rounded-tr-none'
                              : 'bg-[#0B0E11] border border-[#2B2F36] text-white rounded-tl-none'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] opacity-75 mb-1">
                            <span>{msg.senderName}</span>
                            <span>{msg.createdAt}</span>
                          </div>
                          <p className="whitespace-pre-wrap">{msg.message}</p>
                        </div>
                      </div>
                    ))}

                    {isBotTyping && (
                      <div className="flex items-center space-x-2 text-xs text-[#848E9C] p-2 bg-[#0B0E11] rounded-xl w-32 border border-[#2B2F36]">
                        <Bot className="w-4 h-4 text-cyan-400 animate-spin" />
                        <span>Typing...</span>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Chat Input Bar */}
                  <form onSubmit={handleSendChatMessage} className="flex items-center space-x-2 pt-2 border-t border-[#2B2F36]">
                    <input
                      type="text"
                      placeholder="Ask about ZKC transfers, staking, gas, or 2FA..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim()}
                      className="p-2.5 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 disabled:opacity-40 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 2: OPEN NEW SUPPORT TICKET */}
              {activeTab === 'ticket' && (
                <div className="space-y-4 font-mono">
                  {!user ? (
                    <div className="p-6 text-center rounded-xl bg-[#0B0E11] border border-[#2B2F36] space-y-3">
                      <ShieldAlert className="w-8 h-8 text-amber-400 mx-auto" />
                      <h4 className="text-sm font-bold text-white uppercase">Authentication Required</h4>
                      <p className="text-xs text-[#848E9C]">
                        Please sign in to submit and track personal technical support tickets.
                      </p>
                      <button
                        onClick={() => onOpenAuth && onOpenAuth('login')}
                        className="px-4 py-2 rounded-lg bg-cyan-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-cyan-400 transition-colors"
                      >
                        Sign In Now
                      </button>
                    </div>
                  ) : ticketSuccessMsg ? (
                    <div className="p-6 text-center rounded-xl bg-[#0ECB81]/10 border border-[#0ECB81]/30 space-y-3">
                      <CheckCircle2 className="w-8 h-8 text-[#0ECB81] mx-auto" />
                      <h4 className="text-sm font-bold text-white uppercase">{ticketSuccessMsg}</h4>
                      <p className="text-xs text-[#848E9C]">
                        Our 24/7 support staff will respond shortly. You can track status in "My Tickets".
                      </p>
                      <button
                        onClick={() => setTicketSuccessMsg(null)}
                        className="px-3 py-1.5 rounded-lg bg-[#2B2F36] text-xs font-bold text-white hover:bg-[#343942]"
                      >
                        Submit Another Ticket
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleCreateTicket} className="space-y-3">
                      <div>
                        <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                          Inquiry Category
                        </label>
                        <select
                          value={ticketCategory}
                          onChange={(e) => setTicketCategory(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none focus:border-cyan-500"
                        >
                          <option value="WALLET">Wallet & ETH Transfers</option>
                          <option value="STAKING">Staking & APY Rewards</option>
                          <option value="SECURITY">Security & 2FA Reset</option>
                          <option value="DRIVE">Encrypted Storage Drive</option>
                          <option value="OTHER">General Protocol Inquiry</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                          Subject Line
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Brief summary of the issue"
                          value={ticketSubject}
                          onChange={(e) => setTicketSubject(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                          Priority
                        </label>
                        <select
                          value={ticketPriority}
                          onChange={(e) => setTicketPriority(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none focus:border-cyan-500 font-bold"
                        >
                          <option value="LOW">Low - General Question</option>
                          <option value="MEDIUM">Medium - Normal Request</option>
                          <option value="HIGH">High - Urgent Transaction/Wallet Issue</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] text-[#848E9C] uppercase font-bold mb-1">
                          Detailed Description
                        </label>
                        <textarea
                          required
                          rows={4}
                          placeholder="Include TX hash, address, or error details if applicable..."
                          value={ticketMessage}
                          onChange={(e) => setTicketMessage(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none focus:border-cyan-500 resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmittingTicket}
                        className="w-full py-2.5 rounded-lg bg-cyan-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-cyan-400 disabled:opacity-40 transition-colors flex items-center justify-center space-x-2"
                      >
                        <Send className="w-4 h-4" />
                        <span>Submit Support Ticket</span>
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 3: MY SUPPORT TICKETS */}
              {activeTab === 'my-tickets' && user && (
                <div className="space-y-3 font-mono">
                  {selectedTicket ? (
                    <div className="space-y-3">
                      <button
                        onClick={() => setSelectedTicket(null)}
                        className="text-xs text-cyan-400 hover:underline flex items-center space-x-1"
                      >
                        <span>← Back to all tickets</span>
                      </button>

                      <div className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B2F36] space-y-2">
                        <div className="flex items-center justify-between border-b border-[#2B2F36] pb-2">
                          <span className="font-bold text-white text-xs">
                            {selectedTicket.ticketNumber} - {selectedTicket.subject}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                            {selectedTicket.status}
                          </span>
                        </div>

                        {/* Thread */}
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                          {selectedTicket.messages.map((m) => (
                            <div
                              key={m.id}
                              className={`p-2.5 rounded-lg text-xs space-y-1 ${
                                m.sender === 'SUPPORT'
                                  ? 'bg-cyan-500/10 border border-cyan-500/30 text-white'
                                  : 'bg-[#181A20] border border-[#2B2F36] text-white'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[10px] text-[#848E9C]">
                                <span className="font-bold text-cyan-400">{m.senderName}</span>
                                <span>{new Date(m.createdAt).toLocaleString()}</span>
                              </div>
                              <p className="text-xs">{m.message}</p>
                            </div>
                          ))}
                        </div>

                        {/* Reply input */}
                        <form onSubmit={handleSendReply} className="flex items-center space-x-2 pt-2">
                          <input
                            type="text"
                            placeholder="Type a reply..."
                            value={replyInput}
                            onChange={(e) => setReplyInput(e.target.value)}
                            className="flex-1 px-3 py-1.5 rounded-lg bg-[#181A20] border border-[#2B2F36] text-xs text-white focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={isSendingReply || !replyInput.trim()}
                            className="px-3 py-1.5 rounded-lg bg-cyan-500 text-black font-bold text-xs hover:bg-cyan-400 transition-colors"
                          >
                            Reply
                          </button>
                        </form>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {myTickets.length === 0 ? (
                        <div className="p-6 text-center rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-xs text-[#848E9C]">
                          No support tickets found for your account.
                        </div>
                      ) : (
                        myTickets.map((t) => (
                          <div
                            key={t.id}
                            onClick={() => setSelectedTicket(t)}
                            className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B2F36] hover:border-cyan-500/40 transition-all cursor-pointer flex items-center justify-between"
                          >
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-bold text-white text-xs">{t.ticketNumber}</span>
                                <span className="text-xs text-[#848E9C]">{t.subject}</span>
                              </div>
                              <span className="text-[10px] text-[#848E9C]">
                                Category: {t.category} | Created: {new Date(t.createdAt).toLocaleDateString()}
                              </span>
                            </div>

                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                t.status === 'RESOLVED'
                                  ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                                  : 'bg-cyan-500/15 text-cyan-400'
                              }`}
                            >
                              {t.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: KNOWLEDGE BASE & FAQS */}
              {activeTab === 'faq' && (
                <div className="space-y-3 font-mono">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#848E9C] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search knowledge base & FAQs..."
                      value={faqSearch}
                      onChange={(e) => setFaqSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                    {filteredFaqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[#0B0E11] border border-[#2B2F36] space-y-2"
                      >
                        <button
                          onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                          className="w-full flex items-center justify-between text-left text-xs font-bold text-white hover:text-cyan-400 transition-colors"
                        >
                          <span>{faq.q}</span>
                          {expandedFaq === idx ? (
                            <ChevronUp className="w-4 h-4 text-cyan-400 shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[#848E9C] shrink-0" />
                          )}
                        </button>

                        {expandedFaq === idx && (
                          <p className="text-xs text-[#848E9C] leading-relaxed pt-2 border-t border-[#2B2F36]/60 font-sans">
                            {faq.a}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Direct Contact Footer */}
                  <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2 text-cyan-300">
                      <Mail className="w-4 h-4 text-cyan-400" />
                      <span>Email: support@zeikroncoin.com</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
