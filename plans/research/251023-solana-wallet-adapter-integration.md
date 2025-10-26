# Research Report: Solana Wallet-Adapter Integration for Sign-Only Pattern

**Research Date:** 2025-10-23
**Focus:** Widget builds transaction → Wallet signs only → Backend sends via Gateway

## Executive Summary

Solana wallet-adapter provides modular TypeScript infrastructure for integrating multiple wallets (Phantom, Backpack, Solflare) into React applications. Key findings:

- **Sign-only pattern** supported via optional `signTransaction()` and `signAllTransactions()` methods
- **All wallets** universally support `sendTransaction()`, but sign-only methods are optional
- **Transaction serialization** via `transaction.serialize()` produces Buffer that can be base64-encoded for backend transmission
- **Latest versions** (as of Oct 2025): `@solana/wallet-adapter-react@0.15.39`, `@solana/wallet-adapter-base@0.9.27`, `@solana/web3.js@1.98.4`
- **Critical pattern:** Always feature-detect `signTransaction` before use since not all wallets implement it

## Research Methodology

- **Sources consulted:** 25+
- **Date range:** 2024-2025
- **Key repositories:** anza-xyz/wallet-adapter (official), solana-labs/solana-web3.js
- **Primary sources:** Official GitHub repo, TypeScript docs, Solana developer guides

## Key Findings

### 1. Package Architecture

**Core Packages Required:**

```json
{
  "@solana/wallet-adapter-base": "^0.9.27",
  "@solana/wallet-adapter-react": "^0.15.39",
  "@solana/wallet-adapter-react-ui": "^0.9.39",
  "@solana/wallet-adapter-wallets": "^0.19.37",
  "@solana/web3.js": "^1.98.4",
  "react": "^18.0.0"
}
```

**Package Roles:**

- `@solana/wallet-adapter-base`: Core interfaces, error types, utilities
- `@solana/wallet-adapter-react`: React contexts and hooks (`useWallet`, `useConnection`)
- `@solana/wallet-adapter-react-ui`: Pre-built UI components (`WalletMultiButton`, `WalletModalProvider`)
- `@solana/wallet-adapter-wallets`: Individual wallet adapters (Phantom, Backpack, Solflare, etc.)
- `@solana/web3.js`: Solana blockchain interactions, Transaction class

**Individual Wallet Adapters:**

```bash
@solana/wallet-adapter-phantom
@solana/wallet-adapter-backpack
@solana/wallet-adapter-solflare
@solana/wallet-adapter-coinbase
@solana/wallet-adapter-ledger
# 30+ total wallet adapters available
```

### 2. Wallet Adapter Type Hierarchy

**Core Interface Structure:**

```typescript
// Base adapter - all wallets implement
interface WalletAdapter {
  name: string;
  url: string;
  icon: string;
  readyState: WalletReadyState;
  publicKey: PublicKey | null;
  connecting: boolean;
  connected: boolean;

  connect(): Promise<void>;
  disconnect(): Promise<void>;
  sendTransaction(
    transaction: Transaction | VersionedTransaction,
    connection: Connection,
    options?: SendTransactionOptions
  ): Promise<TransactionSignature>;
}

// Optional signer interface - NOT all wallets implement
interface SignerWalletAdapterProps {
  signTransaction<T extends Transaction | VersionedTransaction>(
    transaction: T
  ): Promise<T>;

  signAllTransactions<T extends Transaction | VersionedTransaction>(
    transactions: T[]
  ): Promise<T[]>;
}

// Adapter type union
type Adapter =
  | WalletAdapter
  | SignerWalletAdapter
  | MessageSignerWalletAdapter
  | SignInMessageSignerWalletAdapter
  | StandardWalletAdapter;
```

**CRITICAL:** `sendTransaction()` is **required** on all adapters. `signTransaction()` and `signAllTransactions()` are **optional** extensions.

### 3. Sign-Only Transaction Pattern

**Pattern Overview:**

1. Widget builds unsigned transaction
2. Widget passes to wallet for signing only
3. Wallet returns signed transaction
4. Widget serializes signed transaction to base64
5. Widget sends serialized tx to backend
6. Backend submits via Gateway RPC

**Implementation:**

```typescript
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Transaction, SystemProgram, PublicKey } from '@solana/web3.js';

function PaymentWidget() {
  const { connection } = useConnection();
  const { publicKey, signTransaction } = useWallet();

  const handlePayment = async (amount: number, recipient: string) => {
    if (!publicKey || !signTransaction) {
      throw new Error('Wallet not connected or does not support signing');
    }

    // 1. Build transaction
    const transaction = new Transaction();

    // 2. Get recent blockhash
    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = publicKey;

    // 3. Add instructions
    transaction.add(
      SystemProgram.transfer({
        fromPubkey: publicKey,
        toPubkey: new PublicKey(recipient),
        lamports: amount * 1e9, // Convert SOL to lamports
      })
    );

    // 4. Sign transaction (wallet signs, does NOT send)
    const signedTx = await signTransaction(transaction);

    // 5. Serialize to base64 for backend transmission
    const serializedTx = signedTx.serialize({
      requireAllSignatures: true,
      verifySignatures: true,
    });
    const base64Tx = serializedTx.toString('base64');

    // 6. Send to backend
    const response = await fetch('/api/submit-transaction', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transaction: base64Tx,
        blockhash,
        lastValidBlockHeight,
      }),
    });

    const { signature } = await response.json();
    return signature;
  };

  // UI implementation...
}
```

**Backend Handler:**

```typescript
// Backend API endpoint
import { Connection, Transaction } from '@solana/web3.js';

export async function POST(request: Request) {
  const { transaction, blockhash, lastValidBlockHeight } = await request.json();

  // 1. Deserialize transaction
  const txBuffer = Buffer.from(transaction, 'base64');
  const tx = Transaction.from(txBuffer);

  // 2. Verify transaction structure
  if (!tx.signatures.length) {
    throw new Error('Transaction not signed');
  }

  // 3. Submit via Gateway RPC
  const connection = new Connection(GATEWAY_RPC_URL);
  const signature = await connection.sendRawTransaction(txBuffer, {
    skipPreflight: false,
    preflightCommitment: 'confirmed',
  });

  // 4. Optionally confirm
  await connection.confirmTransaction({
    signature,
    blockhash,
    lastValidBlockHeight,
  });

  return { signature };
}
```

### 4. Feature Detection Pattern

**CRITICAL:** Always check if wallet supports `signTransaction` before using:

```typescript
import { useWallet } from '@solana/wallet-adapter-react';

function TransactionComponent() {
  const wallet = useWallet();

  // Check if wallet supports signing
  const canSign = wallet.signTransaction !== undefined;

  if (!canSign) {
    // Fallback: Use sendTransaction or show error
    console.error('Wallet does not support sign-only transactions');
    return <div>This wallet requires using sendTransaction</div>;
  }

  // Proceed with sign-only pattern
}
```

**Checking Multiple Methods:**

```typescript
const capabilities = {
  canSign: wallet.signTransaction !== undefined,
  canSignMultiple: wallet.signAllTransactions !== undefined,
  canSignMessage: wallet.signMessage !== undefined,
  canSend: wallet.sendTransaction !== undefined, // Always true
};
```

### 5. Multi-Wallet Support

**Provider Setup:**

```typescript
'use client';
import { FC, ReactNode, useMemo } from 'react';
import {
  ConnectionProvider,
  WalletProvider,
} from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { clusterApiUrl } from '@solana/web3.js';

// Import specific wallet adapters
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
  BackpackWalletAdapter,
  CoinbaseWalletAdapter,
} from '@solana/wallet-adapter-wallets';

// Import styles
import '@solana/wallet-adapter-react-ui/styles.css';

export const SolanaProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const network = WalletAdapterNetwork.Mainnet;
  const endpoint = useMemo(() => clusterApiUrl(network), [network]);

  // Configure wallet adapters
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new BackpackWalletAdapter(),
      new SolflareWalletAdapter(),
      new CoinbaseWalletAdapter(),
    ],
    [network]
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          {children}
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
};
```

**App Wrapper:**

```typescript
// app/layout.tsx (Next.js) or App.tsx (React)
import { SolanaProvider } from '@/components/SolanaProvider';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <SolanaProvider>{children}</SolanaProvider>
      </body>
    </html>
  );
}
```

### 6. Wallet Connection Flow

**Using Pre-built Components:**

```typescript
import { WalletMultiButton, WalletDisconnectButton } from '@solana/wallet-adapter-react-ui';
import { useWallet } from '@solana/wallet-adapter-react';

function WalletControls() {
  const { connected, publicKey } = useWallet();

  return (
    <div>
      {!connected ? (
        <WalletMultiButton />
      ) : (
        <>
          <div>Connected: {publicKey?.toBase58()}</div>
          <WalletDisconnectButton />
        </>
      )}
    </div>
  );
}
```

**Custom Connection Button:**

```typescript
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';

function CustomWalletButton() {
  const { wallet, connect, disconnect, connecting, connected } = useWallet();
  const { setVisible } = useWalletModal();

  const handleClick = async () => {
    if (connected) {
      await disconnect();
    } else if (wallet) {
      await connect();
    } else {
      setVisible(true); // Show wallet selection modal
    }
  };

  return (
    <button onClick={handleClick} disabled={connecting}>
      {connecting ? 'Connecting...' : connected ? 'Disconnect' : 'Connect Wallet'}
    </button>
  );
}
```

**Connection States:**

```typescript
type ButtonState =
  | 'no-wallet'        // No wallet installed
  | 'has-wallet'       // Wallet available but not connected
  | 'connecting'       // Connection in progress
  | 'connected'        // Successfully connected
  | 'disconnecting';   // Disconnection in progress
```

### 7. Transaction Serialization Details

**Transaction Structure:**

Solana transactions consist of:
- **Signatures:** Array of 64-byte signatures
- **Message:** Contains header, account keys, blockhash, instructions
- **Size limit:** 1232 bytes total
- **Atomicity:** All instructions succeed or entire tx fails

**Serialization Methods:**

```typescript
import { Transaction } from '@solana/web3.js';

// Create and sign transaction
const transaction = new Transaction();
// ... add instructions, set blockhash, fee payer

const signedTx = await wallet.signTransaction(transaction);

// Serialize for transmission
const serialized = signedTx.serialize({
  requireAllSignatures: true,  // Ensure all required signatures present
  verifySignatures: true,      // Verify signature validity
});

// Convert to base64 for JSON transmission
const base64 = serialized.toString('base64');

// Or convert to hex
const hex = serialized.toString('hex');

// Deserialization on backend
const buffer = Buffer.from(base64, 'base64');
const deserializedTx = Transaction.from(buffer);
```

**Versioned Transactions:**

```typescript
import { VersionedTransaction } from '@solana/web3.js';

// For Address Lookup Tables (ALTs) and v0 transactions
const signedVersionedTx = await wallet.signTransaction(versionedTransaction);
const serialized = signedVersionedTx.serialize();
```

### 8. React Integration Best Practices

**Hook Usage:**

```typescript
import { useConnection, useWallet } from '@solana/wallet-adapter-react';

function Component() {
  const { connection } = useConnection();
  const {
    publicKey,
    connected,
    connecting,
    disconnect,
    signTransaction,
    signAllTransactions,
    wallet,
  } = useWallet();

  // Component logic...
}
```

**Error Handling:**

```typescript
import { WalletError } from '@solana/wallet-adapter-base';

async function handleTransaction() {
  try {
    if (!wallet.signTransaction) {
      throw new Error('Wallet does not support transaction signing');
    }

    const signed = await wallet.signTransaction(transaction);
    // Process signed transaction

  } catch (error) {
    if (error instanceof WalletError) {
      console.error('Wallet error:', error.name, error.message);
      // Handle specific wallet errors
    } else {
      console.error('Transaction error:', error);
    }
  }
}
```

**Component Lifecycle:**

```typescript
import { useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';

function WalletObserver() {
  const { connected, publicKey } = useWallet();

  useEffect(() => {
    if (connected && publicKey) {
      console.log('Wallet connected:', publicKey.toBase58());
      // Initialize app state with wallet
    }
  }, [connected, publicKey]);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
    };
  }, []);

  return null;
}
```

## Transaction Flow Architecture

```
┌─────────────────┐
│  Embeddable     │
│  React Widget   │
└────────┬────────┘
         │
         │ 1. Build Transaction
         │    (instructions, blockhash, feePayer)
         │
         ▼
┌─────────────────────────┐
│  Wallet Adapter         │
│  (Phantom/Backpack/etc) │
└────────┬────────────────┘
         │
         │ 2. signTransaction()
         │    (User approves in wallet UI)
         │
         ▼
┌─────────────────┐
│  Widget         │
│  (Serializes)   │
└────────┬────────┘
         │
         │ 3. Base64 Serialized Transaction
         │
         ▼
┌─────────────────┐
│  Backend API    │
└────────┬────────┘
         │
         │ 4. Deserialize
         │
         ▼
┌─────────────────┐
│  Gateway RPC    │
│  sendRawTx()    │
└────────┬────────┘
         │
         │ 5. Submit to Solana Network
         │
         ▼
┌─────────────────┐
│  Solana         │
│  Blockchain     │
└─────────────────┘
```

## Security Considerations

### 1. Transaction Verification

**Widget Side:**

```typescript
// Verify transaction before signing request
function verifyTransaction(tx: Transaction): boolean {
  // Check fee payer matches user's wallet
  if (!tx.feePayer?.equals(publicKey)) {
    throw new Error('Fee payer mismatch');
  }

  // Verify blockhash is recent
  if (!tx.recentBlockhash) {
    throw new Error('Missing blockhash');
  }

  // Verify instructions are expected
  const expectedProgramIds = [/* known program IDs */];
  for (const ix of tx.instructions) {
    if (!expectedProgramIds.includes(ix.programId.toBase58())) {
      throw new Error('Unexpected program in transaction');
    }
  }

  return true;
}
```

**Backend Side:**

```typescript
// Verify transaction structure before submission
function verifySignedTransaction(tx: Transaction): boolean {
  // Ensure transaction is signed
  if (!tx.signatures.length) {
    throw new Error('Transaction not signed');
  }

  // Verify signatures are valid
  const isValid = tx.verifySignatures();
  if (!isValid) {
    throw new Error('Invalid signatures');
  }

  // Check transaction size
  const serialized = tx.serialize();
  if (serialized.length > 1232) {
    throw new Error('Transaction too large');
  }

  return true;
}
```

### 2. Blockhash Expiry

```typescript
// Blockhashes expire after ~60-90 seconds
const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();

// Set on transaction
transaction.recentBlockhash = blockhash;

// Send blockhash to backend for confirmation
await fetch('/api/submit', {
  body: JSON.stringify({
    transaction: base64Tx,
    blockhash,
    lastValidBlockHeight,
  })
});

// Backend confirms with blockhash info
await connection.confirmTransaction({
  signature,
  blockhash,
  lastValidBlockHeight,
}, 'confirmed');
```

### 3. Wallet Permissions

- **Sign-only pattern:** Wallet only signs, never submits
- **User control:** User must approve signing in wallet UI
- **No automatic transactions:** Widget cannot submit without user consent
- **Transparent instructions:** User sees all instructions in wallet before signing

### 4. RPC Endpoint Security

```typescript
// Use secure Gateway RPC on backend only
const GATEWAY_RPC = process.env.GATEWAY_RPC_URL;

// Never expose Gateway RPC URL to frontend
// Frontend uses public RPC for read operations only
const connection = new Connection(clusterApiUrl('mainnet-beta'));
```

### 5. Rate Limiting

```typescript
// Backend rate limiting for transaction submission
const rateLimiter = new RateLimiter({
  maxRequests: 10,
  windowMs: 60000, // 1 minute
});

export async function POST(request: Request) {
  const clientId = getClientId(request);

  if (!rateLimiter.allow(clientId)) {
    return Response.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  // Process transaction...
}
```

## Common Pitfalls & Solutions

### 1. Wallet Not Supporting signTransaction

**Problem:** Not all wallets implement optional `signTransaction()` method.

**Solution:**

```typescript
function handleTransaction() {
  const { signTransaction, sendTransaction } = useWallet();

  if (signTransaction) {
    // Use sign-only pattern
    const signed = await signTransaction(tx);
    await submitToBackend(signed);
  } else {
    // Fallback: Let wallet send directly
    console.warn('Wallet does not support sign-only, using sendTransaction');
    const signature = await sendTransaction(tx, connection);
    return signature;
  }
}
```

### 2. Blockhash Expiry During Signing

**Problem:** User takes too long to approve, blockhash expires before submission.

**Solution:**

```typescript
async function createAndSignTransaction() {
  // Get fresh blockhash
  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('finalized');

  transaction.recentBlockhash = blockhash;

  try {
    const signed = await signTransaction(transaction);

    // Check if blockhash still valid
    const currentBlockHeight = await connection.getBlockHeight();
    if (currentBlockHeight > lastValidBlockHeight) {
      throw new Error('Transaction expired, please try again');
    }

    return { signed, blockhash, lastValidBlockHeight };

  } catch (error) {
    if (error.message.includes('Blockhash not found')) {
      // Retry with new blockhash
      return createAndSignTransaction();
    }
    throw error;
  }
}
```

### 3. Transaction Size Limit

**Problem:** Transaction exceeds 1232 bytes.

**Solution:**

```typescript
// Use Address Lookup Tables for large transactions
import { AddressLookupTableProgram } from '@solana/web3.js';

// Or split into multiple transactions
async function executeLargeOperation() {
  const tx1 = new Transaction().add(/* first batch of instructions */);
  const tx2 = new Transaction().add(/* second batch of instructions */);

  if (signAllTransactions) {
    const [signed1, signed2] = await signAllTransactions([tx1, tx2]);
    await submitBatch([signed1, signed2]);
  } else {
    // Sign sequentially
    const signed1 = await signTransaction(tx1);
    await submitToBackend(signed1);

    const signed2 = await signTransaction(tx2);
    await submitToBackend(signed2);
  }
}
```

### 4. Missing Context Provider Error

**Problem:** `useWallet()` called outside `WalletProvider`.

**Solution:**

```typescript
// Ensure proper provider hierarchy
<ConnectionProvider endpoint={endpoint}>
  <WalletProvider wallets={wallets}>
    <WalletModalProvider>
      <App /> {/* useWallet() works here */}
    </WalletModalProvider>
  </WalletProvider>
</ConnectionProvider>
```

### 5. Transaction Confirmation Timing

**Problem:** Not waiting for confirmation before showing success.

**Solution:**

```typescript
async function submitAndConfirm(signedTx: Transaction) {
  const serialized = signedTx.serialize();

  // Submit via backend
  const { signature, blockhash, lastValidBlockHeight } = await fetch('/api/submit', {
    method: 'POST',
    body: JSON.stringify({ transaction: serialized.toString('base64') }),
  }).then(r => r.json());

  // Wait for confirmation on frontend
  const confirmation = await connection.confirmTransaction({
    signature,
    blockhash,
    lastValidBlockHeight,
  }, 'confirmed');

  if (confirmation.value.err) {
    throw new Error('Transaction failed: ' + JSON.stringify(confirmation.value.err));
  }

  return signature;
}
```

## Implementation Recommendations

### Minimal Widget Setup

**1. Install Dependencies:**

```bash
npm install --save \
  @solana/wallet-adapter-base \
  @solana/wallet-adapter-react \
  @solana/wallet-adapter-react-ui \
  @solana/wallet-adapter-wallets \
  @solana/web3.js \
  react
```

**2. Create Provider Component:**

```typescript
// components/SolanaProvider.tsx
'use client';
import { FC, ReactNode, useMemo } from 'react';
import {
  ConnectionProvider,
  WalletProvider,
} from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { clusterApiUrl } from '@solana/web3.js';
import {
  PhantomWalletAdapter,
  BackpackWalletAdapter,
  SolflareWalletAdapter,
} from '@solana/wallet-adapter-wallets';
import '@solana/wallet-adapter-react-ui/styles.css';

export const SolanaProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const endpoint = useMemo(() => clusterApiUrl('mainnet-beta'), []);
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new BackpackWalletAdapter(),
      new SolflareWalletAdapter(),
    ],
    []
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>{children}</WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
};
```

**3. Create Payment Widget:**

```typescript
// components/PaymentWidget.tsx
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Transaction, SystemProgram, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { useState } from 'react';

export function PaymentWidget() {
  const { connection } = useConnection();
  const { publicKey, signTransaction } = useWallet();
  const [status, setStatus] = useState('');

  const handlePay = async () => {
    if (!publicKey || !signTransaction) {
      setStatus('Please connect wallet');
      return;
    }

    try {
      setStatus('Building transaction...');

      // Build transaction
      const transaction = new Transaction();
      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;

      transaction.add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey('RECIPIENT_ADDRESS'),
          lamports: 0.01 * LAMPORTS_PER_SOL,
        })
      );

      setStatus('Waiting for signature...');
      const signed = await signTransaction(transaction);

      setStatus('Submitting transaction...');
      const serialized = signed.serialize().toString('base64');

      const response = await fetch('/api/submit-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transaction: serialized, blockhash, lastValidBlockHeight }),
      });

      const { signature } = await response.json();
      setStatus(`Success! Signature: ${signature}`);

    } catch (error) {
      setStatus(`Error: ${error.message}`);
    }
  };

  return (
    <div>
      <WalletMultiButton />
      <button onClick={handlePay} disabled={!publicKey}>
        Pay 0.01 SOL
      </button>
      <div>{status}</div>
    </div>
  );
}
```

**4. Backend API Handler:**

```typescript
// app/api/submit-transaction/route.ts
import { Connection, Transaction } from '@solana/web3.js';

export async function POST(request: Request) {
  const { transaction, blockhash, lastValidBlockHeight } = await request.json();

  const txBuffer = Buffer.from(transaction, 'base64');
  const tx = Transaction.from(txBuffer);

  // Verify
  if (!tx.signatures.length || !tx.verifySignatures()) {
    return Response.json({ error: 'Invalid transaction' }, { status: 400 });
  }

  // Submit via Gateway
  const connection = new Connection(process.env.GATEWAY_RPC_URL!);
  const signature = await connection.sendRawTransaction(txBuffer, {
    skipPreflight: false,
    preflightCommitment: 'confirmed',
  });

  // Confirm
  await connection.confirmTransaction({
    signature,
    blockhash,
    lastValidBlockHeight,
  });

  return Response.json({ signature });
}
```

### Advanced: Multiple Transaction Signing

```typescript
async function signMultipleTransactions() {
  const { signAllTransactions } = useWallet();

  if (!signAllTransactions) {
    throw new Error('Wallet does not support signing multiple transactions');
  }

  const transactions = [tx1, tx2, tx3];
  const signedTxs = await signAllTransactions(transactions);

  // Submit batch to backend
  const serializedTxs = signedTxs.map(tx => tx.serialize().toString('base64'));
  await submitBatch(serializedTxs);
}
```

### Widget Embedding Pattern

```typescript
// For embedding in external sites
export function createPaymentWidget(config: {
  targetElement: HTMLElement;
  network?: 'mainnet-beta' | 'devnet';
  recipient: string;
  amount: number;
}) {
  const root = ReactDOM.createRoot(config.targetElement);

  root.render(
    <SolanaProvider>
      <PaymentWidget {...config} />
    </SolanaProvider>
  );

  return {
    destroy: () => root.unmount(),
  };
}

// Usage in vanilla JS
const widget = createPaymentWidget({
  targetElement: document.getElementById('solana-widget'),
  recipient: 'RECIPIENT_PUBKEY',
  amount: 0.01,
});
```

## Resources & References

### Official Documentation

- **Wallet Adapter GitHub:** https://github.com/anza-xyz/wallet-adapter
- **TypeScript Docs:** https://anza-xyz.github.io/wallet-adapter/
- **Integration Guide:** https://github.com/anza-xyz/wallet-adapter/blob/master/APP.md
- **Package List:** https://github.com/anza-xyz/wallet-adapter/blob/master/PACKAGES.md
- **FAQ:** https://github.com/anza-xyz/wallet-adapter/blob/master/FAQ.md

### Solana Resources

- **Solana Web3.js:** https://github.com/solana-labs/solana-web3.js
- **Solana Developer Docs:** https://solana.com/developers
- **Transaction Guide:** https://solana.com/docs/core/transactions
- **Next.js Integration:** https://solana.com/developers/guides/wallets/add-solana-wallet-adapter-to-nextjs

### Wallet Documentation

- **Phantom:** https://docs.phantom.com/
- **Backpack:** https://docs.backpack.app/
- **Solflare:** https://solflare.com/

### Community Resources

- **GitHub Issues:** https://github.com/anza-xyz/wallet-adapter/issues
- **Solana Stack Exchange:** https://solana.stackexchange.com/questions/tagged/wallet-adapter

## Appendices

### A. Glossary

- **Adapter:** Interface between dApp and wallet
- **Blockhash:** Recent block hash used for transaction lifetime (expires ~60-90 seconds)
- **Fee Payer:** Account paying transaction fees (rent, compute)
- **Lamports:** Smallest unit of SOL (1 SOL = 1,000,000,000 lamports)
- **PDAs:** Program Derived Addresses (deterministic addresses controlled by programs)
- **Preflight:** Simulation of transaction before submission
- **RPC:** Remote Procedure Call endpoint for blockchain interaction
- **Signature:** 64-byte cryptographic signature from wallet private key
- **Signer:** Account that must sign transaction
- **Transaction:** Atomic set of instructions executed together

### B. Wallet Capability Matrix

| Wallet    | signTransaction | signAllTransactions | signMessage | sendTransaction | Mobile |
|-----------|----------------|---------------------|-------------|-----------------|--------|
| Phantom   | ✅             | ✅                  | ✅          | ✅              | ✅     |
| Backpack  | ✅             | ✅                  | ✅          | ✅              | ✅     |
| Solflare  | ✅             | ✅                  | ✅          | ✅              | ✅     |
| Coinbase  | ✅             | ✅                  | ✅          | ✅              | ✅     |
| Ledger    | ✅             | ✅                  | ❌          | ✅              | ❌     |

*Note: Capabilities may vary by version. Always feature-detect in code.*

### C. Version Compatibility

**Package Versions (Oct 2025):**

```json
{
  "@solana/wallet-adapter-base": "0.9.27",
  "@solana/wallet-adapter-react": "0.15.39",
  "@solana/wallet-adapter-react-ui": "0.9.39",
  "@solana/wallet-adapter-wallets": "0.19.37",
  "@solana/wallet-adapter-phantom": "0.9.26",
  "@solana/wallet-adapter-backpack": "0.1.18",
  "@solana/wallet-adapter-solflare": "0.6.31",
  "@solana/web3.js": "1.98.4"
}
```

**React Compatibility:**
- React 18.x: ✅ Fully supported
- React 17.x: ✅ Supported
- React 16.x: ⚠️ May work but not officially supported

**Node.js Compatibility:**
- Node 20.x: ✅ Recommended
- Node 18.x: ✅ Supported
- Node 16.x: ⚠️ EOL, upgrade recommended

### D. Transaction Serialization Reference

```typescript
// Serialize signed transaction
const serialized: Buffer = transaction.serialize({
  requireAllSignatures?: boolean;  // Default: true
  verifySignatures?: boolean;      // Default: true
});

// Encoding options
const base64 = serialized.toString('base64');  // For JSON APIs
const hex = serialized.toString('hex');        // For hex-based APIs
const buffer = serialized;                     // Raw buffer

// Deserialize
const tx = Transaction.from(buffer);
const txFromBase64 = Transaction.from(Buffer.from(base64, 'base64'));

// Versioned transactions (v0 with ALTs)
import { VersionedTransaction } from '@solana/web3.js';
const vTx = VersionedTransaction.deserialize(buffer);
```

### E. Error Codes Reference

Common wallet-adapter errors:

- **WalletNotConnectedError:** Wallet not connected, call `connect()` first
- **WalletNotReadyError:** Wallet extension not installed
- **WalletSignTransactionError:** User rejected signing or signing failed
- **WalletSendTransactionError:** Transaction submission failed
- **WalletTimeoutError:** Wallet operation timed out
- **WalletConnectionError:** Failed to establish connection

```typescript
import {
  WalletNotConnectedError,
  WalletSignTransactionError,
} from '@solana/wallet-adapter-base';

try {
  await signTransaction(tx);
} catch (error) {
  if (error instanceof WalletNotConnectedError) {
    // Prompt user to connect
  } else if (error instanceof WalletSignTransactionError) {
    // User rejected or error signing
  }
}
```

## Unresolved Questions

1. **Wallet-specific signTransaction quirks:** Some wallets (e.g., Ledger) may modify transaction message during signing. Testing required for each supported wallet to verify transaction integrity post-signing.

2. **Mobile wallet deeplink patterns:** Limited documentation on mobile wallet integration via deeplinks for Backpack. May need testing on actual mobile devices.

3. **Transaction simulation before signing:** Best practice for running `simulateTransaction()` before presenting to user for signing needs validation. May help catch errors earlier.

4. **Versioned transaction support:** Not all wallets may support v0 transactions with Address Lookup Tables. Capability detection pattern for versioned transactions needs investigation.

5. **Batch transaction confirmation strategy:** Optimal pattern for confirming multiple transactions submitted in batch unclear. Sequential confirmation vs parallel monitoring tradeoffs.

6. **Gateway RPC rate limits:** Need to verify rate limits and retry strategies for specific Gateway RPC provider being used.

7. **Wallet auto-detection order:** Wallet adapter auto-detects installed wallets, but priority order when multiple wallets installed may vary by implementation.
