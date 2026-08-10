# Installation & Local Setup Guide

## Prerequisites
- Node.js v20.x or higher
- npm v9.x or higher
- PostgreSQL 15+ (Optional if using local database or Docker)

## Step-by-Step Installation

1. Clone repository:
   ```bash
   git clone https://github.com/zeikron/zeikroncoin.git
   cd zeikroncoin
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Setup environment configuration:
   ```bash
   cp .env.example .env
   ```

4. Run Database Migrations & Seeds:
   ```bash
   npx prisma db push
   ```

5. Launch Development Mode:
   ```bash
   npm run dev
   ```

6. Access Web App:
   Open browser at `http://localhost:3000`
