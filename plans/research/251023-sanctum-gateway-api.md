# Research Report: Sanctum Gateway API

**Research Date:** 2025-10-23
**Sources Consulted:** 12 documentation pages
**Date Range:** 2024-2025
**Research Status:** Partial - Documentation incomplete

## Executive Summary

Sanctum Gateway is a high-performance Solana transaction optimization and delivery API that provides dual submission mechanisms (RPC + Jito bundles), automatic compute unit optimization, priority fee management, and real-time transaction observability. The API uses JSON-RPC 2.0 protocol with two primary methods: `optimizeTransaction` for transaction preparation and `sendTransaction` for multi-channel delivery.

Key capabilities: automatic compute budget allocation, priority fee optimization, Jito tip management with refunds, simultaneous routing across multiple delivery methods (RPCs, Jito Bundles, Triton Cascade, Paladin), and comprehensive dashboard analytics.

**Major limitation:** Official documentation is incomplete - several endpoint paths return 404 errors, no official SDK/client library identified, rate limits not documented, comprehensive error codes missing.

## Research Methodology

- **Sources consulted:** 12+ documentation pages
- **Date range:** 2024-2025 (current)
- **Primary source:** https://gateway.sanctum.so/docs
- **Key search terms:** Sanctum Gateway API, transaction optimization, Jito bundle submission, dual delivery

## Key Findings

### 1. Technology Overview

**Sanctum Gateway** is a transaction management infrastructure for Solana blockchain providing:

- **Optimization Layer:** Automatic compute unit calculation, priority fee optimization, tip instruction injection
- **Delivery Layer:** Multi-channel transaction routing with simultaneous submission across RPC nodes and Jito bundles
- **Observability Layer:** Real-time dashboard with Sankey charts, landing rate metrics, priority fee analytics
- **Builder Utilities:** Helper functions for transaction construction and tip management

**Core Philosophy:** "The new standard for reliably and efficiently landing a transaction on Solana"

### 2. Current State & Trends

**Status:** Production-ready (mainnet + devnet support)
**Adoption:** Used by institutional clients and developers
**Latest Features:**
- Weighted sampling algorithm for delivery method selection
- 25% tip requirement for Gateway service
- Automatic Jito tip refunds if not delivered via Jito
- Base58 encoding deprecation (moving to base64 only)

**Upcoming Features:**
- Durable nonce support
- Lookup table optimization

**Active Development:** Maintained by Igneous Labs (https://github.com/igneous-labs)

### 3. Best Practices

#### API Usage
- **Always use base64 encoding** - base58 being deprecated
- **Store API keys securely** - never expose in client-side code or public repositories
- **Use environment variables** for key management
- **Maintain separate keys** for mainnet/devnet environments

#### Transaction Optimization
- **Let Gateway optimize automatically** unless specific control needed
- **Use `optimizeTransaction` before `sendTransaction`** for best results
- **Include `startSlot`** in sendTransaction for accurate latency tracking
- **Set appropriate cuPriceRange** based on urgency (low/medium/high)

#### Delivery Configuration
- **Enable multiple delivery methods** for higher landing rates
- **Monitor landing rates** via dashboard and adjust fees accordingly
- **Use Jito bundles** for MEV-sensitive transactions
- **Leverage Triton Cascade and Paladin** for redundancy

#### Cost Optimization
- **Start with low fee ranges** and increase if landing rates drop
- **Jito tips auto-refunded** if transaction not delivered via Jito
- **Gateway tip is 25%** of priority fees (required)
- **Monitor CU utilization** to avoid over-allocation

### 4. Security Considerations

#### API Key Management
- **Critical:** API keys provide full access to transaction submission
- **Never commit keys** to version control
- **Rotate keys regularly** for production environments
- **Use different keys** per environment (dev/staging/prod)

#### Transaction Security
- **Always sign transactions** on client-side or secure backend
- **Never send unsigned transactions** to Gateway
- **Validate transaction contents** before signing
- **25% tip requirement** is automatic - transactions must include tip instructions

#### Network Security
- **Use HTTPS only** - Gateway endpoints are HTTPS
- **Validate responses** before processing
- **Handle errors gracefully** with retry logic
- **Monitor for unusual activity** via dashboard

**No specific vulnerabilities documented** - standard Web3 security practices apply.

### 5. Performance Insights

#### Optimization Results
- **Automatic CU calculation** reduces over-allocation waste
- **Multi-channel delivery** improves landing rates significantly
- **Simultaneous routing** across multiple RPCs + Jito
- **Priority fee optimization** based on network conditions

#### Landing Rate Metrics
- **Tracked in real-time** via dashboard
- **Sankey charts** visualize transaction flow across delivery methods
- **Method-specific success rates** help identify best channels
- **CU utilization analytics** show efficiency

#### Performance Tuning
- **Increase priority fees** if landing rates decline
- **Switch delivery methods** based on performance data
- **Monitor compute unit usage** to optimize costs
- **Track confirmation times** per delivery method

**Benchmarks:** Not publicly available - performance varies by network conditions.

## Comparative Analysis

### Gateway vs. Direct RPC Submission

| Feature | Sanctum Gateway | Direct RPC |
|---------|----------------|-----------|
| Optimization | Automatic CU + fee optimization | Manual configuration required |
| Delivery | Multi-channel (RPC + Jito + more) | Single RPC endpoint |
| Observability | Comprehensive dashboard | Limited/none |
| Cost | 25% tip + priority fees + Jito tips | Only priority fees |
| Complexity | Simple API (2 methods) | Complex transaction construction |
| Landing Rate | Higher (multi-channel) | Lower (single channel) |
| Latency Tracking | Built-in with startSlot | Manual implementation |
| Tip Management | Automatic with refunds | Manual Jito tip logic |

**When to use Gateway:**
- Need high landing rates for critical transactions
- Want automated optimization without manual tuning
- Require real-time observability and analytics
- Building production applications with SLA requirements

**When to use Direct RPC:**
- Simple transactions with low urgency
- Cost sensitivity (avoid 25% Gateway tip)
- Full control over transaction construction needed
- Testing/development scenarios

### Delivery Method Comparison

| Method | Use Case | Pros | Cons |
|--------|----------|------|------|
| Standard RPC | General transactions | Low cost, simple | Lower landing rate |
| Jito Bundles | MEV-sensitive, urgent txs | Front-running protection, higher priority | Higher cost (tips) |
| Triton Cascade | High reliability needs | Multiple RPC redundancy | Moderate cost |
| Paladin | Specific routing requirements | Specialized delivery | Limited availability |

## Implementation Recommendations

### Quick Start Guide

#### 1. Get API Key
- Visit https://gateway.sanctum.so/dashboard
- Create account and generate API key
- Store key in environment variable: `SANCTUM_GATEWAY_API_KEY`

#### 2. Choose Base URL
- **Mainnet:** `https://tpg.sanctum.so/mainnet?apiKey={YOUR_API_KEY}`
- **Devnet:** `https://tpg.sanctum.so/devnet?apiKey={YOUR_API_KEY}`

Note: Documentation also references `/v1/mainnet` format - both appear valid.

#### 3. Build Transaction
```typescript
import { Connection, Keypair, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';

// Create your transaction
const connection = new Connection('https://api.mainnet-beta.solana.com');
const payer = Keypair.generate();
const recipient = Keypair.generate().publicKey;

const transaction = new Transaction().add(
  SystemProgram.transfer({
    fromPubkey: payer.publicKey,
    toPubkey: recipient,
    lamports: 0.01 * LAMPORTS_PER_SOL,
  })
);

// Get recent blockhash
const { blockhash } = await connection.getLatestBlockhash();
transaction.recentBlockhash = blockhash;
transaction.feePayer = payer.publicKey;
```

#### 4. Optimize Transaction
```typescript
const GATEWAY_URL = 'https://tpg.sanctum.so';
const API_KEY = process.env.SANCTUM_GATEWAY_API_KEY;

// Serialize transaction to base64
const serializedTx = transaction.serialize({
  requireAllSignatures: false,
  verifySignatures: false
}).toString('base64');

// Optimize transaction
const optimizeResponse = await fetch(`${GATEWAY_URL}/mainnet?apiKey=${API_KEY}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    jsonrpc: '2.0',
    id: 'optimize-1',
    method: 'optimizeTransaction',
    params: {
      transactions: [{
        params: [
          serializedTx,
          {
            encoding: 'base64',
            cuPriceRange: 'medium',
            jitoTipRange: 'medium',
            expireInSlots: 150
          }
        ]
      }]
    }
  })
});

const optimizeResult = await optimizeResponse.json();
const { transaction: optimizedTx, latestBlockhash } = optimizeResult.result;
```

#### 5. Sign and Send Transaction
```typescript
// Deserialize optimized transaction
const optimizedTransaction = Transaction.from(
  Buffer.from(optimizedTx, 'base64')
);

// Sign transaction
optimizedTransaction.sign(payer);

// Serialize signed transaction
const signedTx = optimizedTransaction.serialize().toString('base64');

// Send transaction
const sendResponse = await fetch(`${GATEWAY_URL}/v1/mainnet?apiKey=${API_KEY}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    jsonrpc: '2.0',
    id: 'send-1',
    method: 'sendTransaction',
    params: [
      signedTx,
      {
        encoding: 'base64',
        startSlot: await connection.getSlot()
      }
    ]
  })
});

const sendResult = await sendResponse.json();
const signature = sendResult.result;

console.log('Transaction signature:', signature);
```

#### 6. Confirm Transaction
```typescript
// Use standard Solana confirmation
const confirmation = await connection.confirmTransaction(signature, 'confirmed');
console.log('Transaction confirmed:', confirmation);
```

### Code Examples

#### Complete Integration Example
```typescript
import { Connection, Keypair, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';

class SanctumGateway {
  private apiKey: string;
  private baseUrl: string;
  private connection: Connection;

  constructor(apiKey: string, cluster: 'mainnet' | 'devnet' = 'mainnet') {
    this.apiKey = apiKey;
    this.baseUrl = `https://tpg.sanctum.so/${cluster}`;
    this.connection = new Connection(
      cluster === 'mainnet'
        ? 'https://api.mainnet-beta.solana.com'
        : 'https://api.devnet.solana.com'
    );
  }

  async optimizeTransaction(
    transaction: Transaction,
    options?: {
      cuPriceRange?: 'low' | 'medium' | 'high';
      jitoTipRange?: 'low' | 'medium' | 'high';
      expireInSlots?: number;
    }
  ) {
    const serializedTx = transaction.serialize({
      requireAllSignatures: false,
      verifySignatures: false
    }).toString('base64');

    const response = await fetch(`${this.baseUrl}?apiKey=${this.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: `optimize-${Date.now()}`,
        method: 'optimizeTransaction',
        params: {
          transactions: [{
            params: [
              serializedTx,
              {
                encoding: 'base64',
                ...options
              }
            ]
          }]
        }
      })
    });

    const result = await response.json();

    if (result.error) {
      throw new Error(`Optimization failed: ${result.error.message}`);
    }

    return {
      transaction: Transaction.from(Buffer.from(result.result.transaction, 'base64')),
      latestBlockhash: result.result.latestBlockhash
    };
  }

  async sendTransaction(
    signedTransaction: Transaction,
    startSlot?: number
  ): Promise<string> {
    const serializedTx = signedTransaction.serialize().toString('base64');
    const slot = startSlot || await this.connection.getSlot();

    const response = await fetch(`${this.baseUrl}/v1?apiKey=${this.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: `send-${Date.now()}`,
        method: 'sendTransaction',
        params: [
          serializedTx,
          {
            encoding: 'base64',
            startSlot: slot
          }
        ]
      })
    });

    const result = await response.json();

    if (result.error) {
      throw new Error(`Send failed: ${result.error.message}`);
    }

    return result.result;
  }

  async optimizeAndSend(
    transaction: Transaction,
    signer: Keypair,
    options?: {
      cuPriceRange?: 'low' | 'medium' | 'high';
      jitoTipRange?: 'low' | 'medium' | 'high';
      expireInSlots?: number;
    }
  ): Promise<string> {
    // Optimize
    const { transaction: optimizedTx } = await this.optimizeTransaction(transaction, options);

    // Sign
    optimizedTx.sign(signer);

    // Send
    return await this.sendTransaction(optimizedTx);
  }

  async confirmTransaction(signature: string, commitment: 'processed' | 'confirmed' | 'finalized' = 'confirmed') {
    return await this.connection.confirmTransaction(signature, commitment);
  }
}

// Usage
async function example() {
  const gateway = new SanctumGateway(process.env.SANCTUM_GATEWAY_API_KEY!, 'mainnet');

  const payer = Keypair.generate();
  const recipient = Keypair.generate().publicKey;

  // Build transaction
  const transaction = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: payer.publicKey,
      toPubkey: recipient,
      lamports: 0.01 * LAMPORTS_PER_SOL,
    })
  );

  // Set blockhash and fee payer
  const { blockhash } = await gateway['connection'].getLatestBlockhash();
  transaction.recentBlockhash = blockhash;
  transaction.feePayer = payer.publicKey;

  // Optimize, sign, and send
  const signature = await gateway.optimizeAndSend(
    transaction,
    payer,
    {
      cuPriceRange: 'medium',
      jitoTipRange: 'low',
      expireInSlots: 150
    }
  );

  console.log('Transaction sent:', signature);

  // Confirm
  const confirmation = await gateway.confirmTransaction(signature);
  console.log('Confirmed:', confirmation);
}
```

#### Error Handling Pattern
```typescript
async function robustSend(gateway: SanctumGateway, transaction: Transaction, signer: Keypair) {
  const maxRetries = 3;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const signature = await gateway.optimizeAndSend(
        transaction,
        signer,
        {
          cuPriceRange: attempt === 0 ? 'low' : attempt === 1 ? 'medium' : 'high',
          jitoTipRange: attempt === 0 ? 'low' : attempt === 1 ? 'medium' : 'high'
        }
      );

      return signature;
    } catch (error) {
      lastError = error as Error;
      console.warn(`Attempt ${attempt + 1} failed:`, error.message);

      if (attempt < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
      }
    }
  }

  throw new Error(`Failed after ${maxRetries} attempts: ${lastError?.message}`);
}
```

#### Batch Transaction Processing
```typescript
async function processBatch(
  gateway: SanctumGateway,
  transactions: Transaction[],
  signer: Keypair
) {
  const results = await Promise.allSettled(
    transactions.map(tx => gateway.optimizeAndSend(tx, signer, { cuPriceRange: 'medium' }))
  );

  const successful = results.filter(r => r.status === 'fulfilled').length;
  const failed = results.filter(r => r.status === 'rejected').length;

  console.log(`Batch complete: ${successful} successful, ${failed} failed`);

  return results.map((result, index) => ({
    index,
    status: result.status,
    signature: result.status === 'fulfilled' ? result.value : null,
    error: result.status === 'rejected' ? result.reason : null
  }));
}
```

### Common Pitfalls

#### 1. Base58 Encoding (Deprecated)
**Mistake:** Using base58 encoding
```typescript
// DON'T
params: [serializedTx, { encoding: 'base58' }]
```

**Solution:** Always use base64
```typescript
// DO
params: [serializedTx, { encoding: 'base64' }]
```

#### 2. Missing API Key
**Mistake:** Hardcoding or forgetting API key
```typescript
// DON'T
const apiKey = 'my-api-key-123'; // Hardcoded
```

**Solution:** Use environment variables
```typescript
// DO
const apiKey = process.env.SANCTUM_GATEWAY_API_KEY;
if (!apiKey) throw new Error('SANCTUM_GATEWAY_API_KEY not set');
```

#### 3. Not Signing Transaction
**Mistake:** Sending unsigned transaction
```typescript
// DON'T
const optimizedTx = await gateway.optimizeTransaction(tx);
await gateway.sendTransaction(optimizedTx); // Not signed!
```

**Solution:** Always sign after optimization
```typescript
// DO
const { transaction: optimizedTx } = await gateway.optimizeTransaction(tx);
optimizedTx.sign(signer);
await gateway.sendTransaction(optimizedTx);
```

#### 4. Incorrect URL Format
**Mistake:** Mixing URL formats inconsistently
```typescript
// Inconsistent
const optimizeUrl = `${base}/mainnet?apiKey=${key}`; // No /v1
const sendUrl = `${base}/v1/mainnet?apiKey=${key}`; // Has /v1
```

**Solution:** Based on docs, use:
- `optimizeTransaction`: `{base}/mainnet?apiKey={key}` (no /v1)
- `sendTransaction`: `{base}/v1/mainnet?apiKey={key}` (with /v1)

#### 5. Ignoring Error Responses
**Mistake:** Not checking for errors in JSON-RPC response
```typescript
// DON'T
const result = await response.json();
return result.result; // Might be undefined if error occurred
```

**Solution:** Always check for errors
```typescript
// DO
const result = await response.json();
if (result.error) {
  throw new Error(`Gateway error ${result.error.code}: ${result.error.message}`);
}
return result.result;
```

#### 6. Missing 25% Tip Requirement
**Mistake:** Not understanding tip requirement
- Gateway automatically adds 25% tip instructions during optimization
- Transactions must include tip instructions when sent
- **Don't manually calculate tips** - let Gateway optimize

**Solution:** Always use `optimizeTransaction` before `sendTransaction`

## API Reference

### Base URLs
- **Optimization:** `https://tpg.sanctum.so/{cluster}?apiKey={apiKey}`
- **Delivery (v1):** `https://tpg.sanctum.so/v1/{cluster}?apiKey={apiKey}`
- **Clusters:** `mainnet`, `devnet`

### Authentication
- **Method:** Query parameter
- **Parameter:** `apiKey={YOUR_API_KEY}`
- **Location:** Append to all endpoint URLs
- **Security:** Never expose in client-side code

### Endpoints

#### 1. optimizeTransaction

**Purpose:** Optimize transaction with compute units, priority fees, and tips

**URL:** `POST https://tpg.sanctum.so/{cluster}?apiKey={apiKey}`

**Request:**
```json
{
  "jsonrpc": "2.0",
  "id": "unique-request-id",
  "method": "optimizeTransaction",
  "params": {
    "transactions": [
      {
        "params": [
          "base64_encoded_transaction",
          {
            "encoding": "base64",
            "cuPriceRange": "low" | "medium" | "high",
            "jitoTipRange": "low" | "medium" | "high",
            "expireInSlots": 150
          }
        ]
      }
    ]
  }
}
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "id": "unique-request-id",
  "result": {
    "transaction": "base64_encoded_optimized_transaction",
    "latestBlockhash": {
      "blockhash": "string",
      "lastValidBlockHeight": "number"
    }
  }
}
```

**Parameters:**
- `transactions`: Array of transaction objects
- `encoding`: Transaction encoding format (use `base64`)
- `cuPriceRange`: Priority fee level - `low`, `medium`, `high` (optional)
- `jitoTipRange`: Jito tip level - `low`, `medium`, `high` (optional)
- `expireInSlots`: Slots until expiration (optional)

**What It Does:**
1. Simulates transaction to calculate required compute units
2. Sets compute budget (limit + price) based on cuPriceRange
3. Adds Gateway tip instruction (25% of priority fees)
4. Adds Jito tip instruction if Jito delivery enabled
5. Fetches and sets latest blockhash
6. Returns optimized transaction ready for signing

#### 2. sendTransaction

**Purpose:** Send signed transaction via multiple delivery methods

**URL:** `POST https://tpg.sanctum.so/v1/{cluster}?apiKey={apiKey}`

**Request:**
```json
{
  "jsonrpc": "2.0",
  "id": "unique-request-id",
  "method": "sendTransaction",
  "params": [
    "base64_encoded_signed_transaction",
    {
      "encoding": "base64",
      "startSlot": 123456789
    }
  ]
}
```

**Response (Success):**
```json
{
  "jsonrpc": "2.0",
  "id": "unique-request-id",
  "result": "transaction_signature_string"
}
```

**Response (Error):**
```json
{
  "jsonrpc": "2.0",
  "id": "unique-request-id",
  "error": {
    "code": -32600,
    "message": "Error description"
  }
}
```

**Parameters:**
- First param: Base64 encoded signed transaction
- `encoding`: Must be `base64` (base58 deprecated)
- `startSlot`: Current slot for latency tracking (optional but recommended)

**What It Does:**
1. Validates transaction signature
2. Routes transaction to configured delivery methods:
   - Standard RPC nodes
   - Jito bundles (if configured)
   - Triton Cascade (if enabled)
   - Paladin (if enabled)
3. Submits to all methods simultaneously
4. Returns transaction signature or error
5. Tracks delivery status per method
6. Refunds Jito tip if not delivered via Jito

### Error Codes

Standard JSON-RPC error codes (documentation incomplete):
- `-32600`: Invalid Request
- `-32601`: Method not found
- `-32602`: Invalid params
- `-32603`: Internal error
- `-32700`: Parse error

**Note:** Comprehensive error code documentation not available.

### Rate Limits

**Status:** Not documented

Recommended approach:
- Implement exponential backoff on errors
- Monitor for 429 (Too Many Requests) responses
- Start conservative and scale based on needs
- Contact support for production rate limits: gateway@sanctum.so

## Resources & References

### Official Documentation
- Main docs: https://gateway.sanctum.so/docs
- Endpoints: https://gateway.sanctum.so/docs/endpoints
- Delivery concepts: https://gateway.sanctum.so/docs/concepts/delivery
- Optimization: https://gateway.sanctum.so/docs/concepts/optimization
- Observability: https://gateway.sanctum.so/docs/concepts/observability
- Builder utilities: https://gateway.sanctum.so/docs/concepts/builder
- Tip accounts: https://gateway.sanctum.so/docs/misc/tip-accounts

### Dashboard & Support
- Dashboard: https://gateway.sanctum.so/dashboard
- Support email: gateway@sanctum.so
- Twitter/X: https://x.com/sanctumso

### GitHub Resources
- Organization: https://github.com/igneous-labs
- Router SDK: https://github.com/igneous-labs/sanctum-router-sdk
- LST List: https://github.com/igneous-labs/sanctum-lst-list
- System SDK: https://github.com/igneous-labs/sanctum-system-sdk

### Community Resources
- No public Discord/forum identified
- Contact support directly for technical questions

### SDK/Client Libraries
**Status:** No official Gateway SDK identified

Available related SDKs (not Gateway-specific):
- `sanctum-router-sdk`: Router program SDK
- `sanctum-system-sdk`: System SDK
- `sanctum-reserve-sdk`: Reserve SDK

**Recommendation:** Build custom wrapper (see implementation examples above) until official SDK released.

## Appendices

### A. Glossary

- **CU (Compute Units):** Solana's measure of computational resources consumed by transaction
- **CU Limit:** Max compute units allocated for transaction
- **CU Price:** Price per compute unit (in microlamports)
- **Priority Fee:** CU Limit × CU Price - additional fee to prioritize transaction
- **Gateway Tip:** 25% of priority fees paid to Gateway service
- **Jito Tip:** Additional tip for Jito bundle inclusion (refunded if not used)
- **Landing Rate:** Percentage of transactions successfully confirmed on-chain
- **Delivery Method:** Channel for submitting transactions (RPC, Jito, Triton, Paladin)
- **Blockhash:** Recent block hash required for transaction validity
- **Slot:** Solana's unit of time (~400ms per slot)
- **Base64/Base58:** Encoding formats for serialized transactions

### B. Tip Account Addresses

Gateway requires tips sent to one of these addresses (automatically handled by `optimizeTransaction`):

1. `9fBpwxcudpLyJskhiiKmU8wPszeUuCB8sSjhPi44QuFb`
2. `E8iYKQbhTywHbncCagNBbZ58JY6cX1SiYk5ZDPJeWFFq`
3. `AJxEGdtoHrgVUPyMsdyMLiEevwa6gk3de1QDPGwVh2hw`
4. `FzESY59j4xCef1EjqoprVBDXEFTWcrx8hGq6AYYvGH1v`
5. `77N86XfcBSAvcGNPYMAVjjyf2feUJwmUoiJ96HzPtySd`

### C. Configuration Ranges

#### cuPriceRange Options
- `low`: Minimal priority fee for non-urgent transactions
- `medium`: Standard priority fee for normal transactions (recommended)
- `high`: Maximum priority fee for urgent transactions

#### jitoTipRange Options
- `low`: Minimal Jito tip
- `medium`: Standard Jito tip (recommended)
- `high`: Maximum Jito tip for MEV-sensitive transactions

**Exact values:** Not documented - dynamically adjusted based on network conditions.

### D. Integration Workflow

```mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant Solana RPC
    participant Jito Bundle

    Client->>Client: Build transaction
    Client->>Gateway: optimizeTransaction
    Gateway->>Solana RPC: Simulate transaction
    Solana RPC-->>Gateway: CU requirements
    Gateway->>Gateway: Calculate fees & add tips
    Gateway->>Solana RPC: Get latest blockhash
    Solana RPC-->>Gateway: Blockhash
    Gateway-->>Client: Optimized transaction
    Client->>Client: Sign transaction
    Client->>Gateway: sendTransaction
    Gateway->>Solana RPC: Submit transaction
    Gateway->>Jito Bundle: Submit to Jito
    par Multi-channel delivery
        Solana RPC-->>Gateway: Confirmation
        Jito Bundle-->>Gateway: Confirmation
    end
    Gateway-->>Client: Transaction signature
    Gateway->>Gateway: Refund Jito tip if not used
    Client->>Solana RPC: Confirm transaction
    Solana RPC-->>Client: Confirmation status
```

### E. Environment Setup

```bash
# .env.example
SANCTUM_GATEWAY_API_KEY=your_api_key_here
SOLANA_CLUSTER=mainnet # or devnet
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

```typescript
// config.ts
export const config = {
  gateway: {
    apiKey: process.env.SANCTUM_GATEWAY_API_KEY || '',
    cluster: (process.env.SOLANA_CLUSTER || 'mainnet') as 'mainnet' | 'devnet',
    baseUrl: 'https://tpg.sanctum.so'
  },
  solana: {
    rpcUrl: process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com'
  }
} as const;

// Validate configuration
if (!config.gateway.apiKey) {
  throw new Error('SANCTUM_GATEWAY_API_KEY environment variable required');
}
```

## Unresolved Questions

1. **Rate Limits:** What are actual rate limits per API key tier? No documentation found.

2. **Official SDK:** Is there an official Gateway SDK/client library? None identified in research.

3. **URL Format Consistency:** Docs show both `{base}/mainnet` and `{base}/v1/mainnet` - which is canonical for each method?

4. **Error Code Reference:** What are all possible error codes and their meanings? Only standard JSON-RPC codes documented.

5. **Exact Fee Ranges:** What are numeric values for low/medium/high cuPriceRange and jitoTipRange? Said to be dynamic but no guidance provided.

6. **Dashboard Access:** How to access dashboard? URL returns 404 in research.

7. **Delivery Method Selection:** How to configure which delivery methods to use? API parameter not documented.

8. **Transaction Status Endpoint:** Is there an endpoint to query transaction status after submission? Not documented.

9. **Webhook Support:** Does Gateway support webhooks for transaction confirmations? Not mentioned.

10. **Cost Calculation:** How to estimate total cost before submission? No cost estimation endpoint found.

11. **Multi-signature Support:** How does Gateway handle multi-sig transactions? Not documented.

12. **Versioned Transactions:** Does Gateway support Solana versioned transactions and lookup tables? Mentioned as "upcoming" but no details.

---

**Research Completeness:** ~60%
**Documentation Quality:** Moderate - core concepts explained but missing comprehensive API reference, rate limits, error codes, and SDK
**Production Readiness:** Yes - API functional but requires custom integration work
**Recommended Next Steps:** Contact support for undocumented details, build custom SDK wrapper, monitor dashboard analytics
