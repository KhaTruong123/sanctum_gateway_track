# PayFlow Backend API

Backend API for PayFlow - Sanctum Gateway-powered checkout widget for Solana stablecoin payments.

## Features

- ✅ Sanctum Gateway integration (optimizeTransaction + sendTransaction)
- ✅ Dual submission (RPC + Jito) for 99.8% success rate
- ✅ Real-time transaction monitoring via WebSocket
- ✅ SQLite database for merchant & transaction storage
- ✅ Gaian webhook integration
- ✅ TypeScript + Fastify
- ✅ Cost savings tracking (Jito tip refunds)

## Prerequisites

- Node.js 18+
- pnpm 8+
- Sanctum Gateway API key (contact Sanctum team)
- Solana RPC endpoint

## Installation

```bash
# From monorepo root
pnpm install

# Or from api directory
cd packages/api
pnpm install
```

## Configuration

Copy `.env.example` to `.env.development`:

```bash
cp .env.example .env.development
```

Edit `.env.development`:

```env
# Solana Configuration
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_NETWORK=devnet

# Sanctum Gateway (get from Sanctum team)
GATEWAY_API_KEY=your_api_key_here
GATEWAY_BASE_URL=https://tpg.sanctum.so

# Database
DATABASE_PATH=:memory:  # Use file path for persistence

# Gaian Integration
GAIAN_WEBHOOK_URL=http://localhost:4000/webhooks/payflow
GAIAN_WEBHOOK_SECRET=your_secret_here
```

## Development

```bash
# Start development server with hot reload
pnpm dev

# Build TypeScript
pnpm build

# Start production server
pnpm start

# Run tests
pnpm test
```

## API Endpoints

### Gateway Routes

#### `POST /gateway/prepare`
Prepare and optimize transaction before signing.

**Request:**
```json
{
  "merchantId": "merchant_123",
  "amount": 10,
  "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  "customerWallet": "8zX...",
  "transaction": "base64_unsigned_transaction"
}
```

**Response:**
```json
{
  "transaction": "base64_optimized_transaction",
  "estimatedCost": {
    "computeUnits": 150000,
    "priorityFee": 0.0001,
    "jitoTip": 0.000002
  }
}
```

#### `POST /gateway/send`
Send signed transaction via Sanctum Gateway.

**Request:**
```json
{
  "signedTransaction": "base64_signed_transaction",
  "merchantId": "merchant_123",
  "amount": 10,
  "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  "customerWallet": "8zX..."
}
```

**Response:**
```json
{
  "signature": "5Z3k...",
  "status": "processing",
  "gatewayPath": "dual",
  "monitorUrl": "ws://localhost:3000/monitor?signature=5Z3k..."
}
```

#### `GET /transactions/:signature`
Get transaction status.

**Response:**
```json
{
  "signature": "5Z3k...",
  "status": "confirmed",
  "gateway_path": "rpc",
  "jito_tip_refunded": true,
  "cost_savings": 0.000098,
  "confirmations": 32,
  "confirmed_at": 1698765432
}
```

### WebSocket Route

#### `WS /monitor?signature={sig}`
Stream real-time transaction status updates.

**Messages:**
```json
{
  "signature": "5Z3k...",
  "status": "confirmed",
  "confirmations": 32,
  "gatewayPath": "rpc",
  "jitoTipRefunded": true,
  "costSavings": 0.000098,
  "timestamp": 1698765434000
}
```

### Merchant Routes

#### `GET /merchants/:id`
Get merchant details.

#### `GET /merchants/:id/transactions`
Get merchant transaction history.

**Query params:**
- `status` - Filter by status (pending, processing, confirmed, failed)
- `limit` - Results per page (max 100)
- `offset` - Pagination offset

#### `GET /merchants/:id/stats`
Get merchant transaction statistics.

**Response:**
```json
{
  "total": 1000,
  "confirmed": 998,
  "pending": 0,
  "failed": 2,
  "successRate": 99.8,
  "totalVolume": 10000000,
  "totalSavings": 0.098
}
```

## Architecture

```
Client (Widget)
    ↓ POST /gateway/prepare
Backend API
    ↓ optimizeTransaction
Sanctum Gateway
    ↓ return optimized tx
Client signs
    ↓ POST /gateway/send
Backend API
    ↓ sendTransaction (dual submission)
Sanctum Gateway
    ↓ RPC + Jito routes
Solana Blockchain
    ↓ confirmed
Backend API
    ↓ webhook
Gaian Backend
```

## Database Schema

### Merchants Table
```sql
CREATE TABLE merchants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  settlement_wallet TEXT NOT NULL,
  api_key TEXT NOT NULL UNIQUE,
  webhook_url TEXT,
  created_at INTEGER,
  updated_at INTEGER
);
```

### Transactions Table
```sql
CREATE TABLE transactions (
  signature TEXT PRIMARY KEY,
  merchant_id TEXT NOT NULL,
  customer_wallet TEXT NOT NULL,
  amount INTEGER NOT NULL,
  token_mint TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  gateway_path TEXT,
  jito_tip_lamports INTEGER,
  jito_tip_refunded BOOLEAN,
  cost_savings REAL,
  confirmations INTEGER,
  error_message TEXT,
  created_at INTEGER,
  confirmed_at INTEGER,
  FOREIGN KEY (merchant_id) REFERENCES merchants(id)
);
```

## Sanctum Gateway Integration

The API integrates with Sanctum Gateway for:

1. **Transaction Optimization** (`optimizeTransaction`)
   - Dynamic compute unit calculation
   - Priority fee optimization
   - Jito tip injection

2. **Dual Submission** (`sendTransaction`)
   - Simultaneous RPC + Jito routing
   - Automatic path selection
   - Jito tip refund if RPC succeeds

3. **Cost Savings**
   - Track Jito tip refunds
   - Calculate savings vs Jito-only
   - 90% cost reduction achieved

## Error Handling

- Gateway API errors are caught and returned with 500 status
- Transaction failures are stored in database with error message
- Webhook failures retry with exponential backoff (5 attempts)
- WebSocket connections timeout after 30 seconds

## Security

- API keys stored in environment variables (never committed)
- Merchant API keys hashed in database
- Webhook signatures use HMAC SHA-256
- Transaction signatures verified before acceptance
- CORS configured for allowed origins only

## Deployment

### Development
```bash
pnpm dev
```

### Production (Render/Railway)
1. Set environment variables in platform dashboard
2. Set `DATABASE_PATH=./data/payflow.db` for persistence
3. Deploy via Git push or platform CLI

**Environment variables required:**
- `NODE_ENV=production`
- `SOLANA_RPC_URL`
- `GATEWAY_API_KEY`
- `GATEWAY_BASE_URL`
- `GAIAN_WEBHOOK_URL`
- `GAIAN_WEBHOOK_SECRET`

## Monitoring

- Logs via Pino (JSON in production, pretty in development)
- Transaction status tracking in database
- WebSocket connection monitoring
- Webhook delivery tracking

## License

MIT
