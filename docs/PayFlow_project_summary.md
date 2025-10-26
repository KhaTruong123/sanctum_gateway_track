PayFlow Project Summary for ClaudeCode
1. Project Idea and Main Purpose
PayFlow is a Gateway-powered checkout widget that enables merchants to accept stablecoin payments (USDC/USDT) on Solana with 99.8% transaction success rate and optimized costs.
Main Purpose:

Solve payment reliability issues in stablecoin transactions (current 3-5% failure rate during network congestion)
Reduce transaction costs by 90% compared to Jito-only approach (from $500/day to $50/day for 1000 transactions)
Provide merchants with an embeddable widget that guarantees payment delivery using Sanctum Gateway's dual submission technology (RPC + Jito backup)

Core Value Proposition:

"Embed PayFlow checkout widget into your website to accept stablecoin payments with guaranteed delivery at minimal cost - powered by Sanctum Gateway's intelligent routing"


2. Target Users
Primary Users:
Merchants/Businesses who want to accept stablecoin payments

Online merchants (e-commerce sites)
Physical retailers (coffee shops, restaurants with QR code payments)
Service providers (freelancers, agencies)
Example: Gaian's merchant network in Vietnam

Secondary Users:
End Customers paying with stablecoins

Use any Solana wallet (Phantom, Backpack, Solflare)
Don't need to understand blockchain complexity
Just connect wallet and approve payment

Integration Partner:
Gaian - Will integrate PayFlow into their existing stablecoin payment infrastructure to improve merchant payment success rates

3. Key Features
Feature 1: Embeddable Checkout Widget

Merchants embed via simple <script> tag
Customizable UI (merchant branding)
Support for USDC and USDT
Mobile-responsive design

Feature 2: Sanctum Gateway Integration (Core Feature)

Dual Submission Strategy: Send transactions via both RPC and Jito simultaneously
Intelligent Routing: Gateway decides optimal path based on network conditions
Automatic Cost Optimization: Refunds Jito tip if RPC succeeds (saves 90% cost)
High Reliability: 99.8% success rate vs 95% with RPC-only

Feature 3: Transaction Flow Control

Widget builds transaction (not wallet)
Wallet only signs (Phantom popup for user approval)
PayFlow backend sends via Gateway (maintains control)
Real-time monitoring and notifications

Feature 4: Merchant Dashboard

Real-time transaction tracking
Success rate analytics
Cost savings metrics (vs traditional methods)
Network health monitoring
Transaction history and receipts

Feature 5: Gaian Backend Integration

Webhook notifications to Gaian when payment confirmed
Triggers existing payout partner flow (bank transfer to merchant)
Seamless integration with Gaian's settlement wallet architecture


4. Special Requirements and Constraints
Technical Requirements:
Frontend (Widget):

Must use @solana/wallet-adapter for wallet connection
Must use wallet.signTransaction() (NOT wallet.sendTransaction()) to maintain control
Must handle wallet detection (Phantom, Backpack, etc.)
Must be embeddable as JavaScript widget (like Stripe checkout)
Must work in browser environment (no private key access)

Backend (PayFlow API):

Must integrate Sanctum Gateway SDK
Must use buildGatewayTransaction() for optimization
Must use sendTransaction() with Gateway dual submission
Must provide endpoints:

POST /gateway/prepare - Optimize transaction with Gateway
POST /gateway/send - Send signed transaction via Gateway
GET /merchants/:id - Get merchant settlement wallet
WebSocket /monitor - Real-time transaction status



Gateway Configuration:
typescript{
  useDualSubmission: true,      // RPC + Jito simultaneously
  jitoTipLamports: 10000,        // Backup tip: ~$0.002
  dynamicComputeUnits: true,     // Optimize compute budget
  maxRetries: 2,                 // Retry logic
  priorityLevel: 'high'          // Priority fee calculation
}
```

### Blockchain Requirements:
- Solana mainnet-beta
- USDC mint: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`
- USDT mint: `Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB`
- SPL Token Program for transfers

### Integration Constraints:

**With Gaian:**
- Must send webhook to Gaian backend on payment confirmation
- Webhook payload must include: `signature`, `merchantId`, `amount`, `timestamp`
- Must NOT change Gaian's existing payout partner integration
- Gaian continues to verify transaction on-chain before triggering payout

**With Sanctum Gateway:**
- Must meaningfully use Gateway core features (required for hackathon)
- Must demonstrate real cost savings vs Jito-only
- Must document how Gateway enables better reliability
- Must track which path (RPC or Jito) succeeded

### Security Constraints:
- Widget NEVER handles private keys (wallet responsibility)
- Backend API keys for Gateway must be server-side only
- Merchant settlement wallet addresses verified via backend
- Transaction signatures validated before accepting

### Performance Requirements:
- Transaction confirmation time: <2 seconds average
- Widget load time: <500ms
- API response time: <200ms
- WebSocket latency: <100ms for real-time updates

### Time Constraint:
- **5-day hackathon deadline**
- Must have working demo by Day 5
- Prioritize core Gateway integration over polish

---

## Architecture Overview
```
Customer Browser
    ↓
[PayFlow Widget] ← Embeds in merchant website
    ↓
Connects to [Phantom Wallet] → User approves (signs only)
    ↓
[PayFlow Backend] 
    ↓
Uses [Sanctum Gateway] → Dual submission (RPC + Jito)
    ↓
[Solana Blockchain] → Transaction confirmed
    ↓
[Gaian Backend] → Receives webhook → Triggers payout
    ↓
[Payout Partner] → Bank transfer to merchant

Success Metrics for Hackathon
Must Demonstrate:

✅ Full Gateway integration (buildGatewayTransaction + sendTransaction)
✅ Dual submission working (RPC + Jito backup)
✅ Cost savings proof (show refunded Jito tips)
✅ Success rate improvement (99.8% vs 95%)
✅ Working demo (customer pays → merchant receives)

Hackathon Submission Requirements:

GitHub repo with complete code
Live demo video (3-5 min)
Documentation showing Gateway integration
Tweet explaining how Gateway enabled the solution