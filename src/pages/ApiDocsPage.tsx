import React, { useState } from 'react';
import {
  Code,
  Terminal,
  Key,
  Database,
  Play,
  Check,
  Copy,
  Zap,
  Shield,
  Layers,
  ArrowRight,
  Server,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';

interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  category: 'Auth' | 'Wallet' | 'Market' | 'Staking' | 'System';
  description: string;
  headers?: Record<string, string>;
  bodySchema?: string;
  responseExample: string;
}

const API_ENDPOINTS: ApiEndpoint[] = [
  {
    method: 'POST',
    path: '/api/auth/register',
    category: 'Auth',
    description: 'Registers a new customer account and generates a genesis ZKC wallet.',
    bodySchema: JSON.stringify(
      {
        email: 'user@zeikron.com',
        password: 'SecurePassword123!',
        fullName: 'Alex Morgan',
        referralCode: 'ZKC_PROMO',
      },
      null,
      2
    ),
    responseExample: JSON.stringify(
      {
        user: { id: 'usr_178', email: 'user@zeikron.com', fullName: 'Alex Morgan', role: 'CUSTOMER' },
        accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      },
      null,
      2
    ),
  },
  {
    method: 'POST',
    path: '/api/auth/login',
    category: 'Auth',
    description: 'Authenticates a user and returns a signed JWT access token.',
    bodySchema: JSON.stringify({ email: 'user@zeikron.com', password: 'SecurePassword123!' }, null, 2),
    responseExample: JSON.stringify(
      {
        user: { id: 'usr_178', email: 'user@zeikron.com', fullName: 'Alex Morgan' },
        accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      },
      null,
      2
    ),
  },
  {
    method: 'GET',
    path: '/api/tokens/zkc-stats',
    category: 'Market',
    description: 'Retrieves real-time ZeikronCoin market price, 24h volume, and supply stats.',
    responseExample: JSON.stringify(
      {
        priceUsd: 2.45,
        change24h: 12.8,
        high24h: 2.68,
        low24h: 2.12,
        volume24h: '$14,250,920',
        marketCap: '$245,000,000',
        circulatingSupply: '100,000,000 ZKC',
      },
      null,
      2
    ),
  },
  {
    method: 'GET',
    path: '/api/wallet/me',
    category: 'Wallet',
    description: 'Fetches balances (ETH, ZKC, USDT, BTC) and primary address for the logged in user.',
    headers: { Authorization: 'Bearer <ACCESS_TOKEN>' },
    responseExample: JSON.stringify(
      {
        address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
        zkcBalance: 1250.0,
        ethBalance: 1.45,
        usdtBalance: 500.0,
        btcBalance: 0.05,
        chain: 'Ethereum',
        network: 'Sepolia',
      },
      null,
      2
    ),
  },
  {
    method: 'POST',
    path: '/api/transactions/send',
    category: 'Wallet',
    description: 'Initiates a transfer of ETH or ZKC tokens to any valid Ethereum address.',
    headers: { Authorization: 'Bearer <ACCESS_TOKEN>' },
    bodySchema: JSON.stringify(
      {
        toAddress: '0x3F982C...89',
        amount: '0.05',
        asset: 'ETH',
      },
      null,
      2
    ),
    responseExample: JSON.stringify(
      {
        message: 'Transaction sent successfully!',
        txHash: '0x9a8f7c...41b',
        status: 'CONFIRMED',
      },
      null,
      2
    ),
  },
  {
    method: 'GET',
    path: '/api/system/status',
    category: 'System',
    description: 'Gets current operational status, RPC node latency, and system uptime.',
    responseExample: JSON.stringify(
      {
        overallStatus: 'OPERATIONAL',
        systemUptime: '99.98%',
        services: [
          { name: 'Ethereum Sepolia RPC Gateway', status: 'OPERATIONAL', latencyMs: 14 },
          { name: 'Zeikron Mainnet Validator Mesh', status: 'OPERATIONAL', latencyMs: 18 },
        ],
      },
      null,
      2
    ),
  },
  {
    method: 'GET',
    path: '/api/system/audit-logs',
    category: 'System',
    description: 'Retrieves security audit trail events for authenticated sessions.',
    headers: { Authorization: 'Bearer <ACCESS_TOKEN>' },
    responseExample: JSON.stringify(
      {
        total: 12,
        auditLogs: [
          {
            id: 'log_178',
            action: 'USER_LOGIN',
            ipAddress: '127.0.0.1',
            createdAt: '2026-08-10T06:30:00Z',
          },
        ],
      },
      null,
      2
    ),
  },
];

export const ApiDocsPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedEndpoint, setSelectedEndpoint] = useState<ApiEndpoint>(API_ENDPOINTS[0]);
  const [activeLang, setActiveLang] = useState<'curl' | 'js' | 'python' | 'go'>('curl');
  const [copied, setCopied] = useState(false);

  // Interactive Test Runner State
  const [testResult, setTestResult] = useState<string | null>(null);
  const [isLoadingTest, setIsLoadingTest] = useState(false);

  const categories = ['All', 'Auth', 'Wallet', 'Market', 'Staking', 'System'];

  const filteredEndpoints = API_ENDPOINTS.filter(
    (ep) => activeCategory === 'All' || ep.category === activeCategory
  );

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const generateSnippet = (ep: ApiEndpoint, lang: 'curl' | 'js' | 'python' | 'go') => {
    const origin = window.location.origin;
    const url = `${origin}${ep.path}`;

    if (lang === 'curl') {
      let code = `curl -X ${ep.method} "${url}" \\\n  -H "Content-Type: application/json"`;
      if (ep.headers?.Authorization) {
        code += ` \\\n  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>"`;
      }
      if (ep.bodySchema) {
        code += ` \\\n  -d '${ep.bodySchema.replace(/\n/g, '')}'`;
      }
      return code;
    }

    if (lang === 'js') {
      return `const response = await fetch("${url}", {
  method: "${ep.method}",
  headers: {
    "Content-Type": "application/json"${ep.headers?.Authorization ? ',\n    "Authorization": "Bearer <YOUR_ACCESS_TOKEN>"' : ''}
  }${ep.bodySchema ? `,\n  body: JSON.stringify(${ep.bodySchema})` : ''}
});
const data = await response.json();
console.log(data);`;
    }

    if (lang === 'python') {
      return `import requests

url = "${url}"
headers = {
    "Content-Type": "application/json"${ep.headers?.Authorization ? ',\n    "Authorization": "Bearer <YOUR_ACCESS_TOKEN>"' : ''}
}
${ep.bodySchema ? `data = ${ep.bodySchema}\nresponse = requests.${ep.method.toLowerCase()}(url, json=data, headers=headers)` : `response = requests.${ep.method.toLowerCase()}(url, headers=headers)`}

print(response.json())`;
    }

    return `// Go Client Example
package main

import (
    "fmt"
    "net/http"
    "io/ioutil"
)

func main() {
    req, _ := http.NewRequest("${ep.method}", "${url}", nil)
    req.Header.Add("Content-Type", "application/json")
    
    res, _ := http.DefaultClient.Do(req)
    defer res.Body.Close()
    body, _ := ioutil.ReadAll(res.Body)
    fmt.Println(string(body))
}`;
  };

  const handleRunTest = async () => {
    setIsLoadingTest(true);
    setTestResult(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const token = localStorage.getItem('zeikron_access_token');
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const options: RequestInit = {
        method: selectedEndpoint.method,
        headers,
      };

      if (selectedEndpoint.method !== 'GET' && selectedEndpoint.bodySchema) {
        options.body = selectedEndpoint.bodySchema;
      }

      const res = await fetch(selectedEndpoint.path, options);
      const data = await res.json();
      setTestResult(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setTestResult(JSON.stringify({ error: err.message || 'Failed to execute test request.' }, null, 2));
    } finally {
      setIsLoadingTest(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E11] text-[#EAECEF] py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Title Header */}
        <div className="border-b border-[#2B2F36] pb-6">
          <div className="flex items-center space-x-3 mb-2">
            <Code className="w-8 h-8 text-cyan-400" />
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              ZeikronCoin REST API & Developer Hub
            </h1>
          </div>
          <p className="text-sm text-[#848E9C]">
            Integrate custom crypto applications, automated trading bots, and wallet workflows using our high-performance REST APIs.
          </p>
        </div>

        {/* Feature Badges */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[#181A20] border border-[#2B2F36] flex items-center space-x-3">
            <Key className="w-6 h-6 text-cyan-400 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-white uppercase">Authentication</h4>
              <p className="text-xs text-[#848E9C]">Signed JWT Bearer Tokens</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#181A20] border border-[#2B2F36] flex items-center space-x-3">
            <Zap className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-white uppercase">Rate Limits</h4>
              <p className="text-xs text-[#848E9C]">100 requests / minute</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#181A20] border border-[#2B2F36] flex items-center space-x-3">
            <Server className="w-6 h-6 text-blue-400 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-white uppercase">Sepolia Gateway</h4>
              <p className="text-xs text-[#848E9C]">Direct On-Chain Execution</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#181A20] border border-[#2B2F36] flex items-center space-x-3">
            <Shield className="w-6 h-6 text-purple-400 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-white uppercase">Security</h4>
              <p className="text-xs text-[#848E9C]">Encrypted API Key Auth</p>
            </div>
          </div>
        </div>

        {/* Category Selector */}
        <div className="flex items-center space-x-2 border-b border-[#2B2F36] pb-3 overflow-x-auto">
          <span className="text-xs font-mono text-[#848E9C] uppercase mr-2">Category:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeCategory === cat
                  ? 'bg-cyan-500 text-black shadow-md'
                  : 'bg-[#181A20] text-[#848E9C] hover:text-white border border-[#2B2F36]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Two Column Layout: Left Endpoints Explorer / Right Code & Interactive Sandbox */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Endpoints Sidebar */}
          <div className="lg:col-span-5 space-y-3 max-h-[700px] overflow-y-auto pr-1">
            {filteredEndpoints.map((ep, idx) => {
              const isSelected = selectedEndpoint.path === ep.path && selectedEndpoint.method === ep.method;
              return (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedEndpoint(ep);
                    setTestResult(null);
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#181A20] border-cyan-500 shadow-lg shadow-cyan-500/10'
                      : 'bg-[#181A20]/60 border-[#2B2F36] hover:border-cyan-500/40 hover:bg-[#181A20]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase ${
                        ep.method === 'GET'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      }`}
                    >
                      {ep.method}
                    </span>
                    <span className="text-[10px] font-mono text-[#848E9C] uppercase">{ep.category}</span>
                  </div>
                  <h3 className="text-sm font-mono font-bold text-white break-all mb-1">{ep.path}</h3>
                  <p className="text-xs text-[#848E9C] line-clamp-2">{ep.description}</p>
                </div>
              );
            })}
          </div>

          {/* Right Column: Code Snippets & Interactive Sandbox */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#181A20] border border-[#2B2F36] rounded-2xl p-6 shadow-xl space-y-6">
              {/* Endpoint Overview */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <span
                      className={`px-2.5 py-1 rounded text-xs font-mono font-bold uppercase ${
                        selectedEndpoint.method === 'GET'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      }`}
                    >
                      {selectedEndpoint.method}
                    </span>
                    <h2 className="text-lg font-mono font-bold text-white break-all">{selectedEndpoint.path}</h2>
                  </div>
                  <button
                    onClick={handleRunTest}
                    disabled={isLoadingTest}
                    className="px-4 py-2 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 font-bold text-xs uppercase tracking-wider transition-all flex items-center space-x-2 shadow-lg shadow-cyan-500/20"
                  >
                    {isLoadingTest ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    <span>Test Endpoint</span>
                  </button>
                </div>
                <p className="text-sm text-[#848E9C]">{selectedEndpoint.description}</p>
              </div>

              {/* Language Selector Header */}
              <div>
                <div className="flex items-center justify-between border-b border-[#2B2F36] pb-2 mb-3">
                  <div className="flex space-x-2">
                    {(['curl', 'js', 'python', 'go'] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setActiveLang(lang)}
                        className={`px-3 py-1 rounded text-xs font-mono uppercase font-bold transition-all ${
                          activeLang === lang
                            ? 'bg-[#2B2F36] text-cyan-400 border border-cyan-500/40'
                            : 'text-[#848E9C] hover:text-white'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => handleCopyCode(generateSnippet(selectedEndpoint, activeLang))}
                    className="text-xs font-mono text-[#848E9C] hover:text-white flex items-center space-x-1"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied!' : 'Copy Code'}</span>
                  </button>
                </div>

                <pre className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-cyan-300 overflow-x-auto leading-relaxed">
                  {generateSnippet(selectedEndpoint, activeLang)}
                </pre>
              </div>

              {/* Interactive Test Sandbox Results Output */}
              {testResult && (
                <div className="animate-fade-in space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-emerald-400 font-bold flex items-center">
                      <Terminal className="w-4 h-4 mr-1.5" />
                      HTTP Response (200 OK)
                    </span>
                    <span className="text-[#848E9C]">Real-time Sandbox</span>
                  </div>
                  <pre className="p-4 rounded-xl bg-[#0B0E11] border border-emerald-500/30 text-xs font-mono text-emerald-400 overflow-x-auto max-h-60">
                    {testResult}
                  </pre>
                </div>
              )}

              {/* Default Response Example */}
              {!testResult && (
                <div className="space-y-2">
                  <span className="text-xs font-mono text-[#848E9C] uppercase font-bold block">
                    Response Example Schema
                  </span>
                  <pre className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-[#EAECEF] overflow-x-auto max-h-56">
                    {selectedEndpoint.responseExample}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
