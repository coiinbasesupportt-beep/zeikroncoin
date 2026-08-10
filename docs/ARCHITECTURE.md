# System Architecture & Technical Specification

The ZeikronCoin platform utilizes a layered, secure, full-stack microservices-ready design:

```
                  +-----------------------------------+
                  |   React 19 + Vite Frontend SPA    |
                  |  (Tailwind, Zustand, Web3, Motion)|
                  +-----------------+-----------------+
                                    |
                            HTTP / WebSockets
                                    |
                  +-----------------v-----------------+
                  |   Node.js / Express Backend API   |
                  |  (JWT Auth, Rate Limit, Helmet)   |
                  +--------+-----------------+--------+
                           |                 |
            +--------------v---+         +---v--------------+
            |  PostgreSQL DB   |         | Web3 / EVM RPC   |
            |   (Prisma ORM)   |         | (ZeikronCoin.sol)|
            +------------------+         +------------------+
```

## Security Design & Best Practices
1. **Access Control**: Role-Based Access Control (RBAC) distinguishing `CUSTOMER`, `ADMIN`, and `SUPER_ADMIN`.
2. **Data Protection**: Passwords hashed using `bcryptjs` with salt round 12.
3. **Session Management**: Dual Token System with short-lived JWT Access Tokens (15 min) and persistent Refresh Tokens (7 days).
4. **Blockchain Integrity**: ERC-20 smart contract compiled with OpenZeppelin security standards, equipped with emergency circuit-breaker pausing capability.
