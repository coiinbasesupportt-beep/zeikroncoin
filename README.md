# ZeikronCoin (ZKC) Full-Stack Web Application

ZeikronCoin is a production-ready, modular full-stack cryptocurrency platform built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, **Node.js/Express**, **Prisma ORM**, **PostgreSQL**, and **Solidity Smart Contracts**.

---

## 🌟 Key Features

### Customer Portal
- **Web3 & Wallet Integration**: Connect MetaMask, Coinbase Wallet, or WalletConnect. Send and receive ZKC, ETH, BTC, USDT with instant QR codes.
- **Portfolio Analytics**: Live interactive charts tracking asset balances, 24h gainers, yield, and detailed transaction histories.
- **Deposit & Withdrawal Workflows**: Instant crypto deposits, multi-network withdrawal requests with fee calculations and live status tracking.
- **Security & Auth**: JWT authentication with refresh tokens, bcrypt password hashing, 2FA setup, email verification, password reset, and account activity logging.
- **Support System**: Built-in ticketing module with category classification and real-time support responses.

### Admin Portal
- **Overview Dashboard**: High-level telemetry for platform total volume, total users, pending withdrawal queue, system health, and token reserves.
- **User Management**: Filter users, freeze/unfreeze accounts, adjust customer roles, view individual balances and IP audit logs.
- **Approval Workflows**: Review, approve, or reject withdrawal/deposit requests with custom rejection reasons.
- **Smart Contract Control**: Inspect ZKC contract state, pause token transfers in emergency mode, and mint new ZKC tokens directly to reserve addresses.
- **Audit Logs & System Settings**: Immutable platform event log and runtime parameter adjustments.

---

## 📁 Repository Monorepo Structure

```
├── contracts/               # Solidity ERC-20 smart contract, Hardhat config, ABI & deploy scripts
├── database/                # Prisma schema, PostgreSQL migration configs & seed scripts
├── docker/                  # Docker Compose, Dockerfile for frontend & backend, Nginx configs
├── docs/                    # Architecture, API docs, deployment guides, and env specifications
├── .github/workflows/       # GitHub Actions CI/CD workflows
├── src/                     # React 19 Frontend application
│   ├── components/          # Reusable UI components, Navbar, Footer, Modals, Charts
│   ├── pages/               # Public, Customer Dashboard, and Admin views
│   ├── context/             # Auth, Theme, Wallet & Notification State providers
│   └── types/               # Shared TypeScript types & interfaces
└── server.ts                # Express backend REST API & Vite middleware entrypoint
```

---

## 🚀 Quick Start

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and fill in secrets:
   ```bash
   cp .env.example .env
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```
   The application will run on `http://localhost:3000`.

4. **Production Build**:
   ```bash
   npm run build
   npm start
   ```

---

## 📜 Smart Contract Overview (ZeikronCoin - ZKC)

- **Name**: ZeikronCoin
- **Symbol**: ZKC
- **Decimals**: 18
- **Max Supply**: 1,000,000,000 ZKC
- **Genesis Supply**: 100,000,000 ZKC
- **Features**: ERC-20 standard, Mintable (Owner only), Burnable, Pausable (Emergency stop), AccessControl.

---

## 📄 Documentation Index
- [Architecture Documentation](docs/ARCHITECTURE.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Environment Variables](docs/ENVIRONMENT_VARIABLES.md)
- [Installation Guide](docs/INSTALLATION.md)
