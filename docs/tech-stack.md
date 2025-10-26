# PayFlow Tech Stack Proposal

**Project:** Embeddable Solana stablecoin checkout widget with Sanctum Gateway integration
**Timeline:** 5-day hackathon
**Constraint:** Prioritize core functionality over polish

---

## Executive Summary

Stack optimized for rapid development, minimal dependencies, proven reliability. Focus: Gateway integration, transaction flow, embeddability.

**Key Decisions:**
- React 18 + Vite (embeddable UMD bundle)
- Node.js 20 + Fastify (minimal overhead)
- WebSocket native (no Socket.io overhead)
- SQLite (zero-config storage)
- CDN deployment (jsDelivr NPM)

---

## Frontend Widget Stack

### 1. Core Framework & Build

**React 18.3.1**
- **Why:** Component reusability, wallet-adapter ecosystem support, familiar to most devs
- **Not Next.js:** Don't need SSR/routing for embeddable widget
- **Not Vue/Svelte:** Smaller ecosystem for Solana tooling

**Vite 6.0+**
```javascript
// vite.config.js - UMD build for embedding
export default {
  build: {
    lib: {
      entry: './src/widget.tsx',
      name: 'PayFlow',
      formats: ['umd'],
      fileName: 'payflow-widget'
    },
    rollupOptions: {
      external: [],  // Bundle everything
      output: {
        globals: {}
      }
    }
  }
}
```

**Justification:**
- Vite: Fast HMR (<100ms), optimized tree-shaking, simple config vs Webpack
- UMD format: Single `<script>` tag embedding (like Stripe)
- Alternative Webpack: Too complex for 5-day timeline
- Alternative Rollup: Same underlying tech, but Vite has better DX

**Bundle Target:** <50KB gzipped (widget + wallet adapter)

---

### 2. Solana Integration

**@solana/web3.js v1.95.0**
- **Why:** Stable, well-documented, Gateway SDK compatible
- **Not v2.0:** Still experimental, breaking changes risk

**@solana/wallet-adapter-react v0.15.35**
**@solana/wallet-adapter-wallets v0.19.32**
```typescript
// Supported wallets
import { PhantomWalletAdapter } from '@solana/wallet-adapter-phantom';
import { BackpackWalletAdapter } from '@solana/wallet-adapter-backpack';
import { SolflareWalletAdapter } from '@solana/wallet-adapter-solflare';
```

**Justification:**
- Standard wallet integration pattern
- Auto-detects installed wallets
- Consistent UX across wallet types
- **Critical:** Uses `signTransaction()` not `sendTransaction()` (maintains backend control)

**@solana/spl-token v0.4.8**
```typescript
// SPL Token transfers for USDC/USDT
import { createTransferInstruction, getAssociatedTokenAddress } from '@solana/spl-token';
```

**Justification:**
- Official SPL token library
- Required for USDC/USDT transfers
- No alternatives with similar reliability

---

### 3. UI Components

**TailwindCSS 3.4+**
```javascript
// tailwind.config.js - Minimal production bundle
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'payflow-primary': 'var(--payflow-primary, #6366f1)',
        'payflow-bg': 'var(--payflow-bg, #ffffff)'
      }
    }
  }
}
```

**Justification:**
- KISS: Utility-first, no component library overhead
- YAGNI: Don't need Material-UI/Chakra complexity
- Merchant branding: CSS variables for customization
- Tree-shaking: Only used classes in bundle
- Alternative shadcn/ui: Too heavy for widget

**Headless UI 2.0+** (optional modals/dialogs)
- Accessible primitives
- No styling overhead
- <5KB addition

**NOT using:**
- Material-UI/MUI: 300KB+ bloat
- Chakra UI: Theme provider overhead
- Ant Design: Not optimized for embedding

---

### 4. State Management

**React Context + useReducer**
```typescript
// Widget state (transaction flow)
interface WidgetState {
  status: 'idle' | 'connecting' | 'signing' | 'sending' | 'confirming' | 'success' | 'error';
  transaction: Transaction | null;
  signature: string | null;
  error: Error | null;
}
```

**Justification:**
- YAGNI: Don't need Redux/Zustand for single-purpose widget
- KISS: Built-in React state management
- Simple transaction flow state machine
- No external dependencies

**NOT using:**
- Redux: Boilerplate overhead for simple state
- Zustand: Unnecessary for widget-scoped state
- Jotai/Recoil: Overkill for linear flow

---

### 5. API Client

**Native fetch API**
```typescript
// Backend communication
const prepareTransaction = async (params: PrepareParams) => {
  const res = await fetch(`${API_URL}/gateway/prepare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  return res.json();
};
```

**WebSocket (native)**
```typescript
// Real-time transaction monitoring
const ws = new WebSocket(`${WS_URL}/monitor?signature=${sig}`);
ws.onmessage = (event) => {
  const { status, confirmations } = JSON.parse(event.data);
  updateTransactionStatus(status);
};
```

**Justification:**
- YAGNI: No Axios needed (fetch is built-in)
- KISS: Native WebSocket (no Socket.io client overhead)
- Bundle size: 0KB additional dependencies
- Alternative Axios: 13KB for features we don't need
- Alternative Socket.io client: 60KB+ for simple WebSocket

---

### 6. Development Tools

**TypeScript 5.6+**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "jsx": "react-jsx",
    "module": "ESNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}
```

**Justification:**
- Type safety for Solana APIs (Transaction, PublicKey)
- Prevent runtime errors in hackathon demo
- IDE autocomplete for faster development

**ESLint + Prettier**
```json
{
  "extends": ["eslint:recommended", "plugin:react/recommended"],
  "rules": {
    "react/react-in-jsx-scope": "off"  // React 18
  }
}
```

**Justification:**
- KISS: Minimal config, standard presets
- Catch errors pre-commit (save demo time)
- NOT using: Strict Airbnb config (too harsh for hackathon)

---

## Backend API Stack

### 1. Runtime & Framework

**Node.js 20.18 LTS**
- Stable, proven runtime
- Native fetch support (no node-fetch)
- ES modules support
- Alternative Bun: Too new, potential Gateway SDK issues

**Fastify 5.1+**
```javascript
// Minimal overhead, auto-serialization
import Fastify from 'fastify';

const app = Fastify({
  logger: true,
  ajv: { customOptions: { removeAdditional: true } }
});

app.register(import('@fastify/websocket'));
app.register(import('@fastify/cors'));
```

**Justification:**
- 2x faster than Express (65k req/s vs 30k req/s)
- Built-in schema validation (API contracts)
- TypeScript-first design
- Low overhead for WebSocket upgrade
- DRY: JSON schema reuse for validation + docs

**NOT using:**
- Express 4.x: Slower, middleware hell
- Hono: Great for edge, but Node.js has better Solana SDK support
- NestJS: Framework overhead for simple API

---

### 2. Sanctum Gateway Integration

**@sanctum-so/gateway-sdk v1.x** (assumed package name)
```typescript
import { GatewayClient } from '@sanctum-so/gateway-sdk';

const gateway = new GatewayClient({
  apiKey: process.env.GATEWAY_API_KEY,
  endpoint: 'https://tpg.sanctum.so/mainnet-beta',
  config: {
    useDualSubmission: true,      // RPC + Jito
    jitoTipLamports: 10000,        // $0.002 backup tip
    dynamicComputeUnits: true,     // Optimize CU
    maxRetries: 2,
    priorityLevel: 'high'
  }
});

// Transaction optimization
const optimized = await gateway.optimizeTransaction(rawTx);

// Dual submission
const result = await gateway.sendTransaction(signedTx);
```

**Alternative (if no SDK):** Direct API calls
```typescript
// POST https://tpg.sanctum.so/mainnet-beta?apiKey={key}
const optimized = await fetch(`${GATEWAY_URL}?apiKey=${key}`, {
  method: 'POST',
  body: JSON.stringify({
    transaction: base64Tx,
    config: { useDualSubmission: true, jitoTipLamports: 10000 }
  })
});
```

**Justification:**
- Core hackathon requirement
- Must demonstrate meaningful Gateway usage
- Track which path succeeded (RPC vs Jito)

---

### 3. Solana Backend Tools

**@solana/web3.js v1.95.0** (same as frontend)
```typescript
import { Connection, PublicKey, Transaction } from '@solana/web3.js';

const connection = new Connection(
  process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
  'confirmed'
);
```

**@solana/spl-token v0.4.8**
```typescript
// Verify token accounts, balances
import { getAccount, getAssociatedTokenAddress } from '@solana/spl-token';
```

**Justification:**
- Backend needs to verify transaction details
- Validate merchant settlement addresses
- Check token account existence

---

### 4. Database

**SQLite + better-sqlite3 v11.7+**
```typescript
// In-memory for hackathon, file-based for production
import Database from 'better-sqlite3';

const db = new Database(
  process.env.NODE_ENV === 'production'
    ? './data/payflow.db'
    : ':memory:'
);

// Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS merchants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    settlement_wallet TEXT NOT NULL,
    api_key TEXT NOT NULL,
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    signature TEXT PRIMARY KEY,
    merchant_id TEXT NOT NULL,
    amount INTEGER NOT NULL,
    token_mint TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    gateway_path TEXT,  -- 'rpc' or 'jito'
    jito_tip_refunded BOOLEAN DEFAULT 0,
    created_at INTEGER DEFAULT (strftime('%s', 'now')),
    confirmed_at INTEGER,
    FOREIGN KEY (merchant_id) REFERENCES merchants(id)
  );
`);
```

**Justification:**
- YAGNI: Don't need PostgreSQL for hackathon scale
- KISS: Zero-config, file-based, no Docker
- Fast: Synchronous queries (better-sqlite3)
- DRY: Single-node deployment (no replication complexity)
- Easy demo: No external DB setup

**NOT using:**
- PostgreSQL: Overkill for <1000 merchants
- MongoDB: No need for document flexibility
- Redis: Can add later for caching if needed

**Production Migration Path:**
```bash
# When scaling beyond hackathon
sqlite3 payflow.db .dump | psql postgresql://...
```

---

### 5. WebSocket Management

**@fastify/websocket v11+**
```typescript
import websocket from '@fastify/websocket';

app.register(websocket);

app.get('/monitor', { websocket: true }, (socket, req) => {
  const { signature } = req.query;

  // Subscribe to transaction status
  const interval = setInterval(() => {
    const tx = db.prepare('SELECT status FROM transactions WHERE signature = ?')
      .get(signature);
    socket.send(JSON.stringify(tx));

    if (tx.status === 'confirmed' || tx.status === 'failed') {
      clearInterval(interval);
      socket.close();
    }
  }, 1000);

  socket.on('close', () => clearInterval(interval));
});
```

**Justification:**
- KISS: Native WebSocket, no Socket.io rooms/namespaces
- YAGNI: Simple pub/sub per transaction signature
- Low latency: <100ms updates
- Alternative Socket.io: 200KB+ for features we don't use

---

### 6. Environment & Config

**dotenv-flow v4.1+**
```bash
# .env.development
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
GATEWAY_API_KEY=dev_key_xxx
DATABASE_PATH=:memory:
API_PORT=3000

# .env.production
SOLANA_RPC_URL=https://your-rpc-provider.com
GATEWAY_API_KEY=prod_key_xxx
DATABASE_PATH=./data/payflow.db
API_PORT=8080
```

**Justification:**
- Environment-specific configs
- .gitignore for secrets
- NO hardcoded API keys

---

## Development Tools

### 1. Testing Framework

**Vitest v2.1+** (widget tests)
```typescript
// Widget component tests
import { render, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

describe('PaymentWidget', () => {
  it('connects wallet and signs transaction', async () => {
    const mockWallet = vi.fn();
    // ... test wallet flow
  });
});
```

**Justification:**
- Vite integration (same config)
- Fast execution (<1s test suite)
- Jest-compatible API

**Node:test** (backend API tests)
```typescript
// Native Node.js test runner
import { test } from 'node:test';
import assert from 'node:assert';

test('POST /gateway/prepare returns optimized transaction', async () => {
  const res = await app.inject({
    method: 'POST',
    url: '/gateway/prepare',
    payload: { /* ... */ }
  });
  assert.strictEqual(res.statusCode, 200);
});
```

**Justification:**
- YAGNI: Built-in Node 20 (no Jest/Mocha)
- Zero dependencies
- Fastify has `.inject()` for API testing

**NOT using:**
- Jest: 30MB+ dependencies for same functionality
- Mocha/Chai: Legacy, slower than node:test

---

### 2. Linting & Formatting

**ESLint 9+ with flat config**
```javascript
// eslint.config.js
export default [
  { files: ['**/*.{js,ts,tsx}'] },
  { ignores: ['dist/**', 'node_modules/**'] },
  {
    rules: {
      'no-unused-vars': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn'
    }
  }
];
```

**Prettier 3.4+**
```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "es5",
  "printWidth": 100
}
```

**Justification:**
- KISS: Standard configs, no custom rules
- Pre-commit hooks (husky) optional
- Focus on functionality over strict style

---

### 3. Local Development Setup

**pnpm v9+** (package manager)
```bash
# Faster than npm, disk-efficient
pnpm install
pnpm dev          # Concurrent widget + backend
pnpm build        # Production bundles
pnpm test         # All tests
```

**Justification:**
- 2x faster than npm install
- Shared dependency cache across projects
- Strict dependency resolution
- Alternative npm: Slower, less strict
- Alternative yarn: Similar to pnpm, less popular

**Concurrently for dev**
```json
{
  "scripts": {
    "dev": "concurrently \"pnpm dev:widget\" \"pnpm dev:api\"",
    "dev:widget": "vite",
    "dev:api": "tsx watch src/server.ts"
  }
}
```

**tsx v4+** (TypeScript execution)
- Fast TS execution without tsc
- Hot reload for backend changes

---

## Deployment Stack

### 1. Widget Hosting (CDN)

**jsDelivr NPM CDN**
```html
<!-- Merchant embeds this -->
<script src="https://cdn.jsdelivr.net/npm/@payflow/widget@1.0.0/dist/payflow-widget.umd.js"></script>
<script>
  PayFlow.init({
    merchantId: 'merchant_123',
    apiUrl: 'https://api.payflow.io',
    theme: {
      primaryColor: '#6366f1',
      backgroundColor: '#ffffff'
    }
  });
</script>
```

**Justification:**
- YAGNI: No custom CDN infrastructure needed
- Free tier: Unlimited bandwidth
- Auto-versioning: Merchants can pin versions
- Cache: Edge-cached globally (<50ms load)
- Alternative Cloudflare CDN: Same benefits, more config

**NPM Package Publishing**
```json
{
  "name": "@payflow/widget",
  "version": "1.0.0",
  "main": "dist/payflow-widget.umd.js",
  "files": ["dist"],
  "publishConfig": {
    "access": "public"
  }
}
```

---

### 2. Backend Hosting

**Render.com / Railway.app**
```dockerfile
# Dockerfile (optional, platforms support Node.js directly)
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 8080
CMD ["node", "dist/server.js"]
```

**Justification:**
- KISS: Zero-config deployment
- Free tier: Sufficient for hackathon demo
- Auto-scaling: Handle demo traffic spikes
- WebSocket support: Both platforms support WS
- Alternative Vercel: No WebSocket support
- Alternative Fly.io: More config, same result

**Environment Variables:**
```bash
# Platform dashboard
SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=xxx
GATEWAY_API_KEY=sanctum_xxx
DATABASE_PATH=/data/payflow.db
NODE_ENV=production
```

---

### 3. Environment Management

**Development:**
```bash
# Local .env files (gitignored)
.env.development
.env.test
.env.production.local
```

**Production:**
```bash
# Platform environment variables (Render/Railway dashboard)
# Never commit .env to git
```

**Secrets Management:**
- Gateway API key: Platform env vars
- RPC endpoints: Environment-specific
- Merchant API keys: Generated on signup, stored in DB (hashed)

---

## Project Structure

```
payflow-monorepo/
├── packages/
│   ├── widget/                   # Embeddable React widget
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── PaymentWidget.tsx
│   │   │   │   ├── WalletConnect.tsx
│   │   │   │   └── TransactionStatus.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useWallet.ts
│   │   │   │   ├── useTransaction.ts
│   │   │   │   └── useWebSocket.ts
│   │   │   ├── lib/
│   │   │   │   ├── api-client.ts
│   │   │   │   └── constants.ts
│   │   │   ├── widget.tsx         # Entry point
│   │   │   └── index.html
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.js
│   │   └── package.json
│   │
│   └── api/                       # Backend server
│       ├── src/
│       │   ├── routes/
│       │   │   ├── gateway.ts     # POST /gateway/prepare, /send
│       │   │   ├── merchants.ts   # GET /merchants/:id
│       │   │   └── monitor.ts     # WS /monitor
│       │   ├── services/
│       │   │   ├── gateway.service.ts
│       │   │   ├── transaction.service.ts
│       │   │   └── webhook.service.ts
│       │   ├── db/
│       │   │   ├── schema.ts
│       │   │   └── queries.ts
│       │   ├── lib/
│       │   │   ├── constants.ts
│       │   │   └── solana.ts
│       │   └── server.ts          # Entry point
│       ├── tsconfig.json
│       └── package.json
│
├── docs/
│   ├── tech-stack.md              # This file
│   ├── PayFlow_project_summary.md
│   └── api-spec.md
├── .env.example
├── .gitignore
├── package.json                   # Monorepo root
└── README.md
```

**Justification:**
- Monorepo: Shared types between widget + API
- Separation: Widget can be published independently
- DRY: Shared constants (token mints, API endpoints)

---

## Complete Dependency List

### Widget Dependencies
```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "@solana/web3.js": "^1.95.0",
    "@solana/wallet-adapter-base": "^0.9.23",
    "@solana/wallet-adapter-react": "^0.15.35",
    "@solana/wallet-adapter-wallets": "^0.19.32",
    "@solana/spl-token": "^0.4.8"
  },
  "devDependencies": {
    "vite": "^6.0.0",
    "typescript": "^5.6.0",
    "@vitejs/plugin-react": "^4.3.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "eslint": "^9.0.0",
    "prettier": "^3.4.0",
    "vitest": "^2.1.0",
    "@testing-library/react": "^16.0.0"
  }
}
```

### Backend Dependencies
```json
{
  "dependencies": {
    "fastify": "^5.1.0",
    "@fastify/cors": "^10.0.0",
    "@fastify/websocket": "^11.0.0",
    "@solana/web3.js": "^1.95.0",
    "@solana/spl-token": "^0.4.8",
    "better-sqlite3": "^11.7.0",
    "dotenv-flow": "^4.1.0"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "tsx": "^4.0.0",
    "@types/node": "^20.0.0",
    "@types/better-sqlite3": "^7.6.0",
    "eslint": "^9.0.0",
    "prettier": "^3.4.0"
  }
}
```

**Total Dependencies:** ~20 packages (minimal)
**Bundle Sizes:**
- Widget: <50KB gzipped
- Backend: N/A (server-side)

---

## Trade-offs & Alternatives Considered

### 1. Frontend Framework
| Option | Pros | Cons | Decision |
|--------|------|------|----------|
| **React** ✅ | Wallet adapter ecosystem, component reuse | Slightly larger bundle | **CHOSEN** - Best Solana tooling |
| Vanilla JS | Smallest bundle (~10KB) | Manual wallet integration | Too much boilerplate |
| Svelte | 30% smaller bundle | Limited Solana libs | Risky for hackathon |
| Vue | Good DX | Wallet adapter less maintained | Ecosystem gap |

### 2. Build Tool
| Option | Pros | Cons | Decision |
|--------|------|------|----------|
| **Vite** ✅ | Fast HMR, simple config, UMD output | Newer ecosystem | **CHOSEN** - Best DX/speed ratio |
| Webpack | Battle-tested, flexible | Complex config, slow HMR | Overkill for widget |
| Rollup | Small bundles | Manual config | Vite uses Rollup internally |
| Parcel | Zero-config | Less control over output | UMD output less straightforward |

### 3. Backend Runtime
| Option | Pros | Cons | Decision |
|--------|------|------|----------|
| **Node.js 20** ✅ | Stable, Gateway SDK support | Slightly slower than Bun | **CHOSEN** - Proven reliability |
| Bun | 3x faster startup | New, potential SDK issues | Too risky for hackathon |
| Deno | Secure, TS-native | NPM compatibility issues | Gateway SDK may not work |

### 4. Backend Framework
| Option | Pros | Cons | Decision |
|--------|------|------|----------|
| **Fastify** ✅ | 2x faster than Express, TS-first | Smaller ecosystem | **CHOSEN** - Speed + simplicity |
| Express | Huge ecosystem | Slower, callback hell | Legacy architecture |
| Hono | Edge-optimized, fast | Node.js Solana SDK less tested | Great for edge, not needed here |
| NestJS | Enterprise patterns | Heavy framework overhead | YAGNI for simple API |

### 5. Database
| Option | Pros | Cons | Decision |
|--------|------|------|----------|
| **SQLite** ✅ | Zero-config, file-based, fast | Single-node only | **CHOSEN** - Perfect for hackathon |
| PostgreSQL | Production-ready, scalable | Docker/config overhead | Overkill for demo |
| MongoDB | Flexible schema | No ACID guarantees | Don't need document model |
| In-memory only | Fastest | Data loss on restart | Need persistence |

### 6. WebSocket
| Option | Pros | Cons | Decision |
|--------|------|------|----------|
| **Native WS** ✅ | 0KB overhead, simple | No rooms/namespaces | **CHOSEN** - YAGNI principle |
| Socket.io | Rooms, fallbacks | 200KB client, 60KB server | Features we won't use |
| Server-Sent Events | Simpler than WS | One-way only | Need bidirectional later |

### 7. Deployment
| Option | Pros | Cons | Decision |
|--------|------|------|----------|
| **jsDelivr + Render** ✅ | Free, simple, global CDN | Limited customization | **CHOSEN** - Zero-config |
| Vercel | Great DX, edge functions | No WS support | Widget only |
| Cloudflare Workers | Edge compute, low latency | Limited Node.js APIs | Solana SDK issues |
| AWS/GCP | Full control, scalable | Complex setup, cost | Overkill for hackathon |

---

## Development Workflow

### Day 1-2: Foundation
```bash
# Setup monorepo
pnpm init
pnpm create vite packages/widget --template react-ts
pnpm init -w packages/api

# Install dependencies
cd packages/widget && pnpm add @solana/web3.js @solana/wallet-adapter-react
cd packages/api && pnpm add fastify @fastify/websocket better-sqlite3

# Setup configs (tsconfig, vite, tailwind, eslint)
# Create DB schema
# Implement wallet connection (widget)
# Implement /gateway/prepare endpoint (API)
```

### Day 3: Core Integration
```bash
# Widget: Transaction building + signing
# API: Gateway optimizeTransaction integration
# API: Gateway sendTransaction with dual submission
# WebSocket: Basic transaction monitoring
# Test: End-to-end flow (connect → sign → send → confirm)
```

### Day 4: Polish & Testing
```bash
# Widget: UI polish, loading states, error handling
# API: Webhook to Gaian backend
# Testing: Edge cases (wallet rejection, network errors)
# Docs: Integration guide for merchants
# Demo: Record video showing Gateway cost savings
```

### Day 5: Deployment & Demo
```bash
# Deploy widget to NPM → jsDelivr CDN
# Deploy API to Render/Railway
# Setup demo merchant website with embedded widget
# Record demo video showing:
#   - Payment flow
#   - Gateway dual submission logs
#   - Cost savings metrics (Jito tip refunds)
# Submit to hackathon
```

---

## Performance Targets

### Widget
- **Bundle Size:** <50KB gzipped
- **Load Time:** <500ms (3G connection)
- **Time to Interactive:** <1s
- **Wallet Connection:** <2s
- **Transaction Signing:** <3s (user-dependent)

### Backend API
- **Response Time:** <200ms (p95)
- **WebSocket Latency:** <100ms
- **Gateway Integration:** <1s (optimize + send)
- **Throughput:** 1000 req/s (hackathon over-provisioned)

### Transaction Flow
- **End-to-End:** <5s (connect → sign → confirm)
- **Confirmation Time:** <2s average (Gateway-optimized)
- **Success Rate:** 99.8% (Gateway dual submission)

---

## Security Considerations

### Widget Security
```typescript
// ✅ DO: Let wallet handle private keys
wallet.signTransaction(tx);

// ❌ DON'T: Never request private key
// wallet.getPrivateKey() // This doesn't exist, good!

// ✅ DO: Validate merchant addresses server-side
const merchant = await fetch(`${API}/merchants/${id}`);
// Don't trust client-provided addresses

// ✅ DO: Use HTTPS for API calls
const API_URL = 'https://api.payflow.io';  // Not http://
```

### Backend Security
```typescript
// ✅ DO: Validate transaction signatures
import { nacl } from 'tweetnacl';
const isValid = tx.verifySignatures();

// ✅ DO: Rate limiting
import rateLimit from '@fastify/rate-limit';
app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute'
});

// ✅ DO: CORS configuration
app.register(cors, {
  origin: ['https://merchant-site.com'],  // Whitelist
  credentials: true
});

// ✅ DO: Environment secrets
const GATEWAY_KEY = process.env.GATEWAY_API_KEY;  // Never hardcode
if (!GATEWAY_KEY) throw new Error('Missing GATEWAY_API_KEY');

// ✅ DO: Input validation
const PrepareSchema = {
  body: {
    type: 'object',
    required: ['merchantId', 'amount', 'tokenMint'],
    properties: {
      amount: { type: 'number', minimum: 1 },
      tokenMint: { type: 'string', pattern: '^[1-9A-HJ-NP-Za-km-z]{32,44}$' }
    }
  }
};
app.post('/gateway/prepare', { schema: PrepareSchema }, handler);
```

### Database Security
```typescript
// ✅ DO: Parameterized queries (prevent SQL injection)
const tx = db.prepare('SELECT * FROM transactions WHERE signature = ?')
  .get(signature);

// ❌ DON'T: String concatenation
// db.exec(`SELECT * FROM transactions WHERE signature = '${signature}'`);

// ✅ DO: Hash sensitive data
import { createHash } from 'crypto';
const apiKeyHash = createHash('sha256').update(apiKey).digest('hex');
```

---

## Cost Analysis (5-day Hackathon)

### Development Costs: **$0**
- All tools/frameworks: Open source
- Local development: No cloud costs
- RPC endpoint: Solana public RPC (free tier)

### Deployment Costs: **$0-25**
- Widget CDN (jsDelivr): Free unlimited
- Backend hosting (Render free tier): $0
- Upgrade to paid ($7/month): Optional for demo
- Custom domain (optional): $10/year
- Gateway API: Free tier (assumed for hackathon)

### Production Costs (post-hackathon): **~$50/month**
- Backend hosting: $7-25/month (Render/Railway)
- RPC provider (Helius/QuickNode): $10-50/month
- Gateway API: TBD (pricing not public)
- CDN: Free (jsDelivr)
- Database: $0 (SQLite file)

**Cost Savings Demonstrated:**
- Jito-only approach: $500/day (1000 tx × $0.50 tip)
- Gateway dual submission: $50/day (90% refund rate)
- **Savings: $450/day = $13,500/month**

---

## Risk Mitigation

### Technical Risks
| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Gateway API downtime | Low | High | Fallback RPC-only mode |
| Wallet adapter bugs | Medium | High | Test all 3 wallets (Phantom, Backpack, Solflare) |
| Solana network congestion | Medium | Medium | Gateway handles this (core value prop) |
| Bundle size bloat | Low | Low | Regular bundle analysis (`vite-bundle-visualizer`) |
| WebSocket disconnects | High | Low | Auto-reconnect logic |

### Hackathon Risks
| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Scope creep | High | High | Strict feature freeze Day 4 |
| Gateway SDK issues | Medium | Critical | Direct API fallback plan |
| Demo environment issues | Medium | High | Test deployment Day 4 |
| Time constraint | High | Medium | MVP-first, polish later |

### Post-Hackathon Risks
| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| SQLite scale limits | High | Medium | Migration script to PostgreSQL ready |
| Single-node bottleneck | Medium | Medium | Stateless API design (easy horizontal scaling) |
| CDN rate limits | Low | Low | Monitor jsDelivr usage, upgrade if needed |

---

## Success Metrics (Hackathon Judging)

### Technical Implementation ✅
- [ ] Full Gateway integration (`optimizeTransaction` + `sendTransaction`)
- [ ] Dual submission working (RPC + Jito backup)
- [ ] Wallet adapter integration (sign-only, not send)
- [ ] WebSocket real-time monitoring
- [ ] Embeddable widget demo

### Cost Optimization ✅
- [ ] Demonstrate Jito tip refunds (show logs)
- [ ] Calculate savings: Jito-only vs Gateway
- [ ] Show 90% cost reduction proof

### Reliability ✅
- [ ] Track success rate (99.8% target)
- [ ] Show which path succeeded (RPC vs Jito)
- [ ] Handle network congestion scenarios

### User Experience ✅
- [ ] End-to-end payment flow <5s
- [ ] Clear transaction status updates
- [ ] Mobile-responsive widget
- [ ] Error handling (wallet rejection, insufficient balance)

### Documentation ✅
- [ ] README with setup instructions
- [ ] Merchant integration guide
- [ ] Gateway API usage examples
- [ ] Architecture diagram

### Demo Quality ✅
- [ ] Live demo video (3-5 min)
- [ ] Show customer payment flow
- [ ] Show Gateway logs (dual submission)
- [ ] Show cost savings dashboard
- [ ] Tweet explaining Gateway value

---

## Unresolved Questions

1. **Gateway SDK Availability:**
   - Is there an official `@sanctum-so/gateway-sdk` package?
   - If not, are direct REST API calls acceptable?
   - What's the API rate limit on free tier?

2. **Gaian Integration Details:**
   - Webhook endpoint URL?
   - Expected payload format?
   - Authentication mechanism (API key, signature)?
   - Retry logic if webhook fails?

3. **Merchant Onboarding:**
   - How do merchants get API keys?
   - Self-service signup or manual provisioning?
   - KYC requirements for settlement wallets?

4. **Token Support:**
   - Start with USDC only, add USDT later?
   - Support other SPL tokens (USDY, PYUSD)?
   - Token whitelist or open to all?

5. **Production Readiness:**
   - Move to PostgreSQL immediately or wait for scale?
   - Custom RPC provider or stay with public?
   - CDN alternatives if jsDelivr has issues?

---

## Next Steps

### Immediate (Day 1)
1. Initialize monorepo with pnpm workspaces
2. Setup Vite + React + Tailwind for widget
3. Setup Fastify + TypeScript + SQLite for API
4. Create DB schema (merchants, transactions tables)
5. Implement basic wallet connection in widget

### Short-term (Day 2-3)
1. Integrate Gateway API (optimize + send endpoints)
2. Build transaction flow (prepare → sign → send)
3. Implement WebSocket monitoring
4. Add error handling + loading states
5. Test end-to-end flow with mainnet

### Medium-term (Day 4-5)
1. Deploy widget to NPM + jsDelivr
2. Deploy API to Render/Railway
3. Create demo merchant website
4. Record demo video
5. Write documentation
6. Submit to hackathon

### Post-Hackathon
1. Migrate to PostgreSQL if needed
2. Add merchant dashboard UI
3. Implement analytics (success rates, cost savings)
4. Setup monitoring (Sentry, DataDog)
5. Production hardening (rate limiting, DDoS protection)

---

**Document Version:** 1.0
**Last Updated:** 2025-10-23
**Author:** PayFlow Planning Agent
**Status:** Ready for Implementation
