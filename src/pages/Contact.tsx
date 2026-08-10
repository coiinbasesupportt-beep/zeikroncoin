import React, { useState } from 'react';
import { Mail, MessageSquare, Send, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Contact: React.FC = () => {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('GENERAL');
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please sign in to submit a support ticket.');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('zeikron_access_token');
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ subject, category, message }),
      });

      if (res.ok) {
        setSuccess(true);
        setSubject('');
        setMessage('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="text-center space-y-2">
        <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest font-mono">Customer Support</span>
        <h1 className="text-2xl font-extrabold text-white">Contact Zeikron Protocol</h1>
        <p className="text-xs text-[#848E9C]">
          Have questions or need technical support? Open a support ticket below or check our FAQ.
        </p>
      </div>

      <div className="p-6 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-xl space-y-4">
        {success ? (
          <div className="p-5 rounded bg-[#0ECB81]/10 border border-[#0ECB81]/30 text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 text-[#0ECB81] mx-auto" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Support Ticket Submitted!</h3>
            <p className="text-xs text-[#848E9C]">
              Our 24/7 security & support engineering team will review your inquiry shortly.
            </p>
            <button
              onClick={() => setSuccess(false)}
              className="px-3 py-1.5 rounded bg-[#2B2F36] text-xs font-bold text-white hover:bg-[#343942]"
            >
              Submit Another Inquiry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Inquiry Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none"
                >
                  <option value="GENERAL">General Inquiry</option>
                  <option value="WALLET">Wallet & Transfers</option>
                  <option value="STAKING">Staking & Yield</option>
                  <option value="SECURITY">Security & 2FA</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="Short description of topic"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#848E9C] uppercase tracking-wider mb-1">Message Details</label>
              <textarea
                required
                rows={5}
                placeholder="Detailed description of your question or issue..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 rounded bg-[#0B0E11] border border-[#2B2F36] text-xs text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded font-bold text-xs uppercase tracking-wider text-black bg-cyan-500 hover:bg-cyan-400 shadow-md flex items-center justify-center space-x-2 transition-all"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting Ticket...' : 'Submit Support Ticket'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
