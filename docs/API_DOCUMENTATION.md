# ZeikronCoin REST API Specification

All API endpoints return JSON response formats and use HTTP status codes according to standard conventions.

Authentication headers required for protected routes:
`Authorization: Bearer <JWT_ACCESS_TOKEN>`

---

## 1. Authentication Endpoints `/api/auth`

### POST `/api/auth/register`
Creates a new customer account.
- **Body**: `{ email, password, fullName, referralCode? }`
- **Response**: `{ user, accessToken, refreshToken }`

### POST `/api/auth/login`
Authenticates a user and returns access + refresh tokens.
- **Body**: `{ email, password, twoFactorCode? }`
- **Response**: `{ user, accessToken, refreshToken, requires2FA? }`

### GET `/api/auth/me`
Retrieves authenticated profile state.
- **Headers**: `Bearer token`
- **Response**: `{ user, wallet }`

### POST `/api/auth/refresh`
Exchanges refresh token for a new access token.
- **Body**: `{ refreshToken }`
- **Response**: `{ accessToken }`

### POST `/api/auth/change-password`
Updates user password.
- **Body**: `{ oldPassword, newPassword }`

---

## 2. Wallet Endpoints `/api/wallet`

### GET `/api/wallet/overview`
Returns wallet address, multi-token balances, 24h market performance, and total USD value.

### POST `/api/wallet/send`
Executes a crypto send transaction.
- **Body**: `{ recipientAddress, currency, amount }`

### GET `/api/wallet/transactions`
Paginated transaction history with filtering options (`type`, `status`, `currency`).

---

## 3. Deposit & Withdrawal Endpoints `/api/deposits` & `/api/withdrawals`

### POST `/api/deposits`
Initiates a new crypto deposit request.
- **Body**: `{ currency, amount, txHash }`

### POST `/api/withdrawals`
Submits a withdrawal request to an external address.
- **Body**: `{ currency, amount, destinationAddress }`

---

## 4. Admin Endpoints `/api/admin`

### GET `/api/admin/dashboard`
Returns overall platform KPIs (Total Users, ZKC Total Supply, Volume 24h, Pending Approvals Count).

### GET `/api/admin/users`
List all users with search, role filters, and pagination.

### POST `/api/admin/users/:id/status`
Updates user account status (`ACTIVE`, `FROZEN`, `BANNED`).

### POST `/api/admin/withdrawals/:id/approve`
Approves a pending user withdrawal and releases crypto tokens.

### POST `/api/admin/withdrawals/:id/reject`
Rejects a pending withdrawal with reason notification.

### POST `/api/admin/contract/mint`
Mints new ZKC tokens via administrative contract owner key.
