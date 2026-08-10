# Deployment Guide

## Vercel (Frontend Deployment)
1. Import repository into Vercel Dashboard.
2. Build Settings:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Set environment variable:
   `VITE_API_URL="https://your-backend-railway-url.up.railway.app"`

## Railway / Render (Backend & Database)
1. Provision a PostgreSQL instance in Railway/Render.
2. Deploy Docker container or Node service specifying `docker/Dockerfile.backend`.
3. Set environment variables (`DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `ETH_RPC_URL`).
4. Run Prisma database migrations:
   `npx prisma db push`

## Docker Compose Production Setup
```bash
docker-compose -f docker/docker-compose.yml up -d --build
```
