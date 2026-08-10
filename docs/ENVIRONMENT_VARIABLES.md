# Environment Variables Reference

| Variable | Description | Required | Default |
|---|---|---|---|
| `PORT` | HTTP Listening port | Yes | 3000 |
| `NODE_ENV` | Application environment (`development` / `production`) | Yes | `development` |
| `DATABASE_URL` | PostgreSQL connection string | Yes | - |
| `JWT_SECRET` | Secret key for signing access tokens | Yes | - |
| `JWT_REFRESH_SECRET` | Secret key for refresh tokens | Yes | - |
| `ETH_RPC_URL` | Ethereum EVM RPC provider node URL | Optional | Sepolia public RPC |
| `ZEIKRON_TOKEN_ADDRESS` | Deployed ZeikronCoin ERC-20 contract address | Optional | Deployed address |
| `ADMIN_WALLET_PRIVATE_KEY` | Deployer / Mint key for administrative transactions | Optional | Test key |
