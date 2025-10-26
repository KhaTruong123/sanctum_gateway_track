# PayFlow Product Development Requirements (PDR)

**Version:** 1.0
**Last Updated:** 2025-10-24
**Status:** Approved for Implementation
**Project Type:** Hackathon (5-day timeline)

---

## 1. Executive Summary

### Product Vision
PayFlow is an embeddable checkout widget that revolutionizes stablecoin payments on Solana by leveraging Sanctum Gateway's dual-submission technology to achieve 99.8% transaction success rates and 90% cost savings compared to Jito-only approaches.

### Problem Statement
Current stablecoin payment solutions face critical challenges:
- **3-5% transaction failure rate** during network congestion
- **High costs:** $500/day in Jito tips for 1000 transactions
- **Poor user experience:** Failed payments frustrate customers and merchants
- **Complexity:** Merchants struggle to integrate blockchain payment systems

### Solution Overview
PayFlow provides a **Stripe-like embeddable widget** that:
1. Merchants embed via single `<script>` tag
2. Customers connect Solana wallet (Phantom, Backpack, Solflare)
3. Widget builds transaction, wallet signs only
4. Backend routes via Sanctum Gateway (RPC + Jito dual submission)
5. 99.8% success rate with 90% cost savings (Jito tip refunds)

### Key Value Propositions
- **For Merchants:** Reliable payments, 90% cost savings, simple integration
- **For Customers:** Fast checkout (<5s), familiar wallet UX, transparent status
- **For Gaian:** Improved payment success rates for merchant network

### Target Market
- **Primary:** APAC merchants (Vietnam focus via Gaian partnership)
- **Secondary:** Global merchants accepting USDC/USDT on Solana
- **Integration Partner:** Gaian neobank infrastructure

### Success Metrics
- **Transaction Success Rate:** 99.8% (vs 95% RPC-only)
- **Cost Savings:** 90% reduction vs Jito-only
- **Transaction Speed:** <2s average confirmation
- **Widget Load Time:** <500ms
- **Merchant Adoption:** 100+ merchants (post-hackathon goal)

---

## 2. Product Overview

### What is PayFlow?

PayFlow is a **Gateway-powered payment widget** that enables merchants to accept USDC and USDT stablecoin payments on Solana with guaranteed reliability and minimal costs.

**Core Components:**
1. **Embeddable Widget** (Frontend) - React-based checkout UI
2. **Backend API** (Server) - Sanctum Gateway integration + transaction orchestration
3. **Merchant Dashboard** (Management) - Analytics, transaction history, cost tracking

### Core Capabilities

#### 1. Dual Submission Technology
- Sends transactions via **both RPC and Jito simultaneously**
- Gateway intelligently routes based on network conditions
- Jito tips auto-refunded if RPC succeeds (90% of the time)

#### 2. Wallet Integration
- Supports Phantom, Backpack, Solflare (top 3 Solana wallets)
- Widget builds transaction, **wallet only signs** (maintains control)
- Serialized signed transaction sent to backend via Gateway

#### 3. Real-Time Monitoring
- WebSocket connection for live transaction status
- Shows which path succeeded (RPC vs Jito)
- Network health indicators

#### 4. Merchant Customization
- CSS variables for brand colors, fonts
- Configurable via JavaScript init options
- White-label ready

### Key Differentiators vs Competitors

| Feature | PayFlow | Jito-Only | RPC-Only |
|---------|---------|-----------|----------|
| **Success Rate** | 99.8% | 99% | 95% |
| **Cost (1000 tx/day)** | $50 | $500 | $0 |
| **Network Congestion Handling** | ✅ Dual path | ⚠️ Jito only | ❌ Fails |
| **Cost Optimization** | ✅ Auto-refund | ❌ Always pays tip | N/A |
| **Transaction Control** | ✅ Widget signs, backend sends | ❌ Wallet sends | ❌ Wallet sends |
| **Embeddability** | ✅ `<script>` tag | ❌ Custom integration | ❌ Custom integration |

### Integration with Gaian Ecosystem

PayFlow integrates seamlessly with Gaian's stablecoin neobank infrastructure:

```
Customer Payment Flow:
1. Customer scans QR / clicks pay on merchant site
2. PayFlow widget opens → Connect wallet
3. Customer approves transaction in wallet
4. PayFlow backend sends via Gateway → Solana blockchain
5. Transaction confirmed → Webhook to Gaian backend
6. Gaian triggers payout partner → Bank transfer to merchant (VND)
```

**Integration Points:**
- **Webhook:** PayFlow → Gaian (payment confirmed)
- **Settlement Wallets:** Verified merchant addresses
- **No Changes:** Gaian's existing payout partner integration remains unchanged

---

## 3. User Personas & Use Cases

### Persona 1: Vietnamese Merchant (Primary)

**Profile:**
- Name: Anh Nguyen
- Role: Coffee shop owner in Ho Chi Minh City
- Tech Savvy: Medium (uses Shopify, basic website)
- Pain: Loses 5% of crypto payments to failed transactions
- Goal: Accept international payments, receive VND to bank account

**User Story:**
> "As a Vietnamese merchant, I want to accept USDC payments from international customers so I can expand my business globally without worrying about payment failures or complex blockchain setup."

**Use Case:**
1. Anh signs up with Gaian merchant network
2. Gaian provides PayFlow widget embed code
3. Anh adds `<script>` tag to Shopify site
4. Customer from USA pays $5 USDC for coffee
5. PayFlow ensures payment succeeds (99.8% rate)
6. Gaian settles VND to Anh's bank account
7. Anh sees real-time transaction in dashboard

**Success Criteria:**
- Zero coding knowledge required
- 100% payment success (perceived)
- VND in bank account within 24 hours
- Clear transaction history

---

### Persona 2: End Customer (Secondary)

**Profile:**
- Name: Sarah Chen
- Role: Digital nomad in Southeast Asia
- Tech Savvy: High (uses crypto wallets)
- Pain: Payment failures when network is congested
- Goal: Fast, reliable checkout with crypto

**User Story:**
> "As a customer paying with crypto, I want a fast checkout experience that doesn't fail during network congestion so I can complete my purchase reliably."

**Use Case:**
1. Sarah visits merchant website, adds item to cart
2. Clicks "Pay with Crypto" → PayFlow widget opens
3. Selects Phantom wallet → Approves connection
4. Reviews payment details (10 USDC)
5. Approves in Phantom → Widget shows "Sending via Sanctum Gateway"
6. Transaction confirms in <2 seconds
7. Success screen with Solana Explorer link

**Success Criteria:**
- Checkout completes in <5 seconds
- No failed transactions (even during congestion)
- Familiar wallet UX (no surprises)
- Clear status updates

---

### Persona 3: Gaian Integration Partner

**Profile:**
- Name: Gaian Product Team
- Role: Fintech infrastructure provider
- Tech Savvy: Expert
- Pain: 3-5% payment failures hurt merchant trust
- Goal: Improve merchant payment reliability

**User Story:**
> "As Gaian's product team, we need a reliable payment widget to integrate into our merchant infrastructure so our merchants experience <1% payment failures and trust our platform."

**Use Case:**
1. Gaian receives PayFlow webhook on payment confirmation
2. Verifies transaction on-chain (signature + amount)
3. Triggers existing payout partner API
4. Bank transfer to merchant settlement wallet
5. Gaian dashboard updates with transaction status

**Integration Requirements:**
- **Webhook Format:**
  ```json
  {
    "signature": "5Z3k...",
    "merchantId": "merchant_123",
    "amount": 10000000,
    "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    "timestamp": 1698765432,
    "status": "confirmed"
  }
  ```
- **Retry Logic:** Exponential backoff if webhook fails
- **Verification:** Gaian independently verifies on-chain before payout

**Success Criteria:**
- >99% webhook delivery rate
- <500ms webhook response time
- Zero changes to existing payout partner integration

---

## 4. Functional Requirements

### 4.1 Widget (Frontend)

#### FR-W1: Wallet Connection
**Description:** Allow customers to connect Solana wallets (Phantom, Backpack, Solflare)

**Requirements:**
- Auto-detect installed wallets in browser
- Show list of available wallets with logos
- "Connect Wallet" button triggers wallet popup
- Handle wallet connection errors gracefully
- Remember last used wallet (localStorage)

**Acceptance Criteria:**
- [ ] All 3 wallets (Phantom, Backpack, Solflare) detected correctly
- [ ] Connection completes in <2 seconds
- [ ] Error message shown if no wallet installed
- [ ] User can switch wallets mid-flow

---

#### FR-W2: Payment Form
**Description:** Display payment details for customer review

**Requirements:**
- Show amount in USDC/USDT with USD equivalent
- Token selection dropdown (USDC/USDT)
- Merchant name and settlement wallet address
- Customer wallet balance check
- Clear CTA button ("Pay {amount} {token}")

**Acceptance Criteria:**
- [ ] Amount displays with 2 decimal places
- [ ] Token logos (USDC blue, USDT green) shown correctly
- [ ] Insufficient balance warning if customer can't pay
- [ ] Settlement address shown in truncated format (abc...xyz)

---

#### FR-W3: Transaction Signing
**Description:** Build transaction and request wallet signature

**Requirements:**
- Construct SPL token transfer instruction
- Fetch recent blockhash from backend
- Call `wallet.signTransaction()` (NOT `sendTransaction`)
- Handle wallet rejection gracefully
- Serialize signed transaction to base64

**Acceptance Criteria:**
- [ ] Transaction built correctly (ATA creation if needed)
- [ ] Wallet popup shows correct amount and recipient
- [ ] User can reject transaction (shows error state)
- [ ] Signed transaction serialized for backend

---

#### FR-W4: Transaction Submission
**Description:** Send signed transaction to backend via Gateway

**Requirements:**
- POST signed transaction to `/gateway/send` endpoint
- Show loading state "Sending via Sanctum Gateway..."
- Display which path is being used (RPC + Jito dual submission)
- Poll for confirmation or use WebSocket for real-time updates

**Acceptance Criteria:**
- [ ] Loading indicator animates during submission
- [ ] Status updates in real-time (<1s latency)
- [ ] Network errors handled with retry button
- [ ] Timeout after 30 seconds with error message

---

#### FR-W5: Success/Error Handling
**Description:** Show final transaction status with actions

**Requirements:**
- **Success State:**
  - Animated green checkmark
  - Transaction signature with Solana Explorer link
  - Cost savings display ("Saved $X via Gateway")
  - "Done" button to close widget
- **Error State:**
  - Red X icon
  - Clear error message (e.g., "Insufficient balance", "Transaction failed")
  - Retry button
  - Support link

**Acceptance Criteria:**
- [ ] Success animation plays for 600ms
- [ ] Transaction link opens Solana Explorer in new tab
- [ ] Cost savings calculated correctly
- [ ] Error messages are user-friendly (no tech jargon)

---

#### FR-W6: Embeddability
**Description:** Widget embeds easily on any website

**Requirements:**
- Single `<script>` tag embed
- UMD bundle works without module loader
- CSS scoped to `.pf-*` classes (no conflicts)
- Works in iframe if needed
- Responsive on mobile, tablet, desktop

**Embed Example:**
```html
<script src="https://cdn.jsdelivr.net/npm/@payflow/widget@1.0.0"></script>
<script>
  PayFlow.init({
    merchantId: 'merchant_123',
    apiUrl: 'https://api.payflow.io',
    onSuccess: (signature) => console.log('Payment successful:', signature),
    onError: (error) => console.error('Payment failed:', error),
    theme: {
      primaryColor: '#22C55E',
      borderRadius: '12px'
    }
  });
</script>
```

**Acceptance Criteria:**
- [ ] Widget loads in <500ms on 3G connection
- [ ] No styling conflicts with host site
- [ ] Works on iOS Safari, Android Chrome, desktop browsers
- [ ] Merchant can customize colors and fonts

---

### 4.2 Backend API

#### FR-B1: Transaction Preparation
**Endpoint:** `POST /gateway/prepare`

**Description:** Optimize transaction with Sanctum Gateway before signing

**Request:**
```json
{
  "merchantId": "merchant_123",
  "amount": 10,
  "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  "customerWallet": "8zX...",
  "config": {
    "useDualSubmission": true,
    "jitoTipLamports": 10000
  }
}
```

**Response:**
```json
{
  "transaction": "base64_encoded_transaction",
  "blockhash": "Abc123...",
  "estimatedCost": {
    "computeUnits": 150000,
    "priorityFee": 0.0001,
    "jitoTip": 0.000002
  }
}
```

**Requirements:**
- Call Gateway API `optimizeTransaction` endpoint
- Create ATA if recipient doesn't have one
- Set optimal compute units and priority fees
- Return unsigned transaction for widget to sign

**Acceptance Criteria:**
- [ ] Response time <200ms (p95)
- [ ] ATA creation included if needed
- [ ] Compute units optimized (not over-provisioned)
- [ ] Blockhash valid for 60 seconds

---

#### FR-B2: Transaction Submission
**Endpoint:** `POST /gateway/send`

**Description:** Send signed transaction via Sanctum Gateway dual submission

**Request:**
```json
{
  "signedTransaction": "base64_signed_tx",
  "merchantId": "merchant_123"
}
```

**Response:**
```json
{
  "signature": "5Z3k...",
  "status": "processing",
  "gatewayPath": "dual_submission",
  "monitorUrl": "wss://api.payflow.io/monitor?signature=5Z3k..."
}
```

**Requirements:**
- Call Gateway API `sendTransaction` with dual submission enabled
- Store transaction in database (signature, merchant, amount, status)
- Return signature immediately (don't wait for confirmation)
- Monitor confirmation status in background

**Acceptance Criteria:**
- [ ] Response time <200ms
- [ ] Signature returned immediately
- [ ] Gateway dual submission confirmed in logs
- [ ] Transaction stored in DB with "processing" status

---

#### FR-B3: Transaction Monitoring
**Endpoint:** `GET /transactions/:signature`

**Description:** Check transaction confirmation status

**Response:**
```json
{
  "signature": "5Z3k...",
  "status": "confirmed",
  "confirmations": 32,
  "gatewayPath": "rpc",
  "jitoTipRefunded": true,
  "costSavings": 0.000098,
  "confirmedAt": 1698765432
}
```

**Requirements:**
- Poll Solana RPC for confirmation status
- Track which path succeeded (RPC vs Jito)
- Calculate cost savings (Jito tip refunded?)
- Update database with confirmation data

**Acceptance Criteria:**
- [ ] Status updates every 500ms until confirmed
- [ ] Correct path identified (rpc/jito)
- [ ] Cost savings calculated accurately
- [ ] "confirmed" status after 32 confirmations

---

#### FR-B4: WebSocket Real-Time Updates
**Endpoint:** `WS /monitor?signature={sig}`

**Description:** Stream transaction status updates to widget

**WebSocket Messages:**
```json
// Sent every 500ms
{
  "signature": "5Z3k...",
  "status": "processing",
  "confirmations": 0,
  "timestamp": 1698765432
}

// On confirmation
{
  "signature": "5Z3k...",
  "status": "confirmed",
  "confirmations": 32,
  "gatewayPath": "rpc",
  "jitoTipRefunded": true,
  "timestamp": 1698765434
}
```

**Requirements:**
- WebSocket connection established on transaction submission
- Status updates sent every 500ms
- Connection closes after confirmation or 30s timeout
- Reconnect logic if connection drops

**Acceptance Criteria:**
- [ ] WebSocket latency <100ms
- [ ] Updates sent within 500ms of status change
- [ ] Connection auto-closes after confirmation
- [ ] Graceful handling of disconnects

---

#### FR-B5: Merchant Management
**Endpoint:** `GET /merchants/:id`

**Description:** Retrieve merchant settlement wallet and configuration

**Response:**
```json
{
  "merchantId": "merchant_123",
  "name": "Anh's Coffee Shop",
  "settlementWallet": "8zX...",
  "supportedTokens": ["USDC", "USDT"],
  "webhookUrl": "https://gaian.api/webhooks/payflow",
  "createdAt": 1698000000
}
```

**Requirements:**
- Validate merchant API key in request header
- Return settlement wallet address for transaction construction
- Cache merchant data (1 hour TTL)

**Acceptance Criteria:**
- [ ] Response time <50ms (cached)
- [ ] 404 error if merchant not found
- [ ] 401 error if invalid API key

---

#### FR-B6: Gaian Webhook Integration
**Description:** Notify Gaian backend when payment is confirmed

**Webhook Payload:**
```json
{
  "signature": "5Z3k...",
  "merchantId": "merchant_123",
  "amount": 10000000,
  "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  "customerWallet": "8zX...",
  "timestamp": 1698765434,
  "status": "confirmed",
  "gatewayPath": "rpc"
}
```

**Requirements:**
- Send webhook immediately after 32 confirmations
- Retry with exponential backoff (5 attempts max)
- Log webhook responses for debugging
- Don't block transaction confirmation on webhook failure

**Acceptance Criteria:**
- [ ] Webhook sent within 1 second of confirmation
- [ ] Retry logic: 1s, 2s, 4s, 8s, 16s delays
- [ ] 200-299 response codes considered success
- [ ] Failures logged for manual investigation

---

### 4.3 Merchant Dashboard

#### FR-D1: Transaction History
**Description:** View all transactions for merchant

**Requirements:**
- Paginated table (50 transactions per page)
- Columns: Timestamp, Signature, Amount, Token, Status, Gateway Path, Cost
- Filters: Date range, status (confirmed/failed), token type
- Search by signature or customer wallet
- Export to CSV

**Acceptance Criteria:**
- [ ] Table loads in <1 second
- [ ] Pagination works smoothly
- [ ] Filters update results instantly
- [ ] CSV export includes all filtered results

---

#### FR-D2: Analytics Dashboard
**Description:** Show merchant performance metrics

**Widgets:**
1. **Total Revenue:** Sum of confirmed transactions (24h, 7d, 30d)
2. **Transaction Count:** Number of payments (with success rate %)
3. **Cost Savings:** Total saved via Gateway (vs Jito-only)
4. **Success Rate Chart:** Line chart of success rate over time
5. **Gateway Path Breakdown:** Pie chart (RPC vs Jito)

**Requirements:**
- Real-time updates (WebSocket or 30s polling)
- Responsive charts (mobile, tablet, desktop)
- Date range selector (custom range picker)

**Acceptance Criteria:**
- [ ] Metrics update within 5 seconds of new transaction
- [ ] Charts render smoothly on mobile
- [ ] Date range selector works correctly

---

#### FR-D3: Network Health Monitoring
**Description:** Show Solana network and Gateway status

**Indicators:**
- Solana RPC latency (green <200ms, yellow 200-500ms, red >500ms)
- Gateway API status (up/down)
- Recent transaction success rate (last 100 transactions)
- Estimated confirmation time

**Acceptance Criteria:**
- [ ] Status updates every 30 seconds
- [ ] Color-coded indicators (green/yellow/red)
- [ ] Historical uptime chart (last 7 days)

---

## 5. Non-Functional Requirements

### NFR-1: Performance

**Requirements:**
- **Widget Load Time:** <500ms (3G connection)
- **Widget Bundle Size:** <50KB gzipped
- **API Response Time:** <200ms (p95)
- **Transaction Confirmation:** <2 seconds average
- **WebSocket Latency:** <100ms for real-time updates

**Acceptance Criteria:**
- [ ] Lighthouse performance score >90
- [ ] Bundle analyzer shows <50KB gzipped
- [ ] Load testing shows <200ms p95 response time
- [ ] Real-world testing shows <2s average confirmation

---

### NFR-2: Security

**Requirements:**
- **Wallet Signatures:** Widget never handles private keys
- **API Keys:** Gateway API key stored server-side only (env vars)
- **Merchant Verification:** Settlement wallet addresses verified via backend
- **Transaction Validation:** Signatures verified before acceptance
- **HTTPS Only:** All API calls use HTTPS
- **Rate Limiting:** 100 requests/minute per IP
- **Input Validation:** All API inputs validated with JSON schemas

**Acceptance Criteria:**
- [ ] No private keys in frontend code
- [ ] No API keys in frontend code
- [ ] All endpoints behind HTTPS
- [ ] Rate limiting enforced
- [ ] Signatures verified on-chain before webhook

---

### NFR-3: Scalability

**Requirements:**
- **Transaction Throughput:** 1000 transactions/hour (hackathon scale)
- **Concurrent Users:** 500 simultaneous widget users
- **Database:** SQLite sufficient for <10k merchants (migrate to PostgreSQL for scale)
- **Horizontal Scaling:** Stateless API design allows multiple server instances

**Acceptance Criteria:**
- [ ] Load testing shows 1000 tx/hour capacity
- [ ] 500 concurrent WebSocket connections stable
- [ ] Database query times <50ms at 10k merchants

---

### NFR-4: Reliability

**Requirements:**
- **Transaction Success Rate:** 99.8% (via Gateway dual submission)
- **API Uptime:** 99.9% (8.76 hours downtime/year allowed)
- **WebSocket Reconnect:** Auto-reconnect on disconnect
- **Fallback Mode:** RPC-only fallback if Gateway API down

**Acceptance Criteria:**
- [ ] Success rate >99.8% in production testing
- [ ] Uptime monitored with alerts
- [ ] WebSocket reconnect logic tested
- [ ] Fallback mode activates when Gateway unavailable

---

### NFR-5: Accessibility (WCAG 2.1 AA)

**Requirements:**
- **Color Contrast:** 4.5:1 for normal text, 3:1 for large text
- **Keyboard Navigation:** Full keyboard support (Tab, Enter, ESC)
- **Screen Readers:** ARIA labels for all interactive elements
- **Touch Targets:** 44x44px minimum on mobile
- **Focus Indicators:** 3px outline on focus

**Acceptance Criteria:**
- [ ] Lighthouse accessibility score >95
- [ ] Keyboard-only navigation works
- [ ] VoiceOver (iOS) and NVDA (Windows) testing passed
- [ ] Touch targets meet 44px minimum

---

### NFR-6: Browser Compatibility

**Supported Browsers:**
- Chrome 90+ (desktop, Android)
- Safari 14+ (desktop, iOS)
- Firefox 88+
- Brave 1.24+
- Edge 90+

**Not Supported:**
- Internet Explorer
- Opera Mini
- Browsers without Web3 wallet extensions

**Acceptance Criteria:**
- [ ] Widget works on all supported browsers
- [ ] Wallet detection works correctly
- [ ] Responsive design tested on real devices

---

### NFR-7: Mobile Responsiveness

**Requirements:**
- **Breakpoints:** 320px (mobile), 640px (tablet), 1024px (desktop)
- **Touch Targets:** 48x48px recommended
- **Viewport:** Widget adapts to screen size (100% width on mobile, fixed 420px on desktop)
- **Gestures:** Swipe to close modal on mobile

**Acceptance Criteria:**
- [ ] Widget renders correctly on iPhone SE (320px width)
- [ ] Touch targets meet 48px on mobile
- [ ] Modal scrolls smoothly on mobile
- [ ] Swipe gesture closes modal

---

## 6. Technical Architecture

### High-Level System Diagram

```
┌─────────────────┐
│  Merchant Site  │
│  (Embed Widget) │
└────────┬────────┘
         │ <script src="...">
         ▼
┌─────────────────────────────────────────┐
│         PayFlow Widget (React)          │
│  ┌──────────────────────────────────┐   │
│  │ 1. Connect Wallet (Phantom/etc)  │   │
│  │ 2. Build Transaction             │   │
│  │ 3. Sign with Wallet              │   │
│  │ 4. Send to Backend               │   │
│  └──────────────────────────────────┘   │
└───────────────┬─────────────────────────┘
                │ HTTPS POST /gateway/send
                ▼
┌──────────────────────────────────────────┐
│      PayFlow Backend API (Fastify)       │
│  ┌────────────────────────────────────┐  │
│  │ Sanctum Gateway Integration        │  │
│  │ • Call optimizeTransaction API     │  │
│  │ • Call sendTransaction API         │  │
│  │   (Dual submission: RPC + Jito)    │  │
│  └────────────────────────────────────┘  │
└─────────┬──────────────────┬─────────────┘
          │                  │ Webhook
          │ JSON-RPC         ▼
          ▼           ┌──────────────┐
┌─────────────────┐  │ Gaian Backend│
│ Sanctum Gateway │  │ • Verify TX  │
│ (tpg.sanctum.so)│  │ • Trigger    │
│ • RPC route     │  │   Payout     │
│ • Jito route    │  └──────────────┘
│ • Auto refund   │
└────────┬────────┘
         │ sendTransaction
         ▼
┌──────────────────┐
│ Solana Blockchain│
│  mainnet-beta    │
│ • USDC/USDT SPL  │
│ • Token transfer │
└──────────────────┘
```

### Component Breakdown

#### Frontend Widget
- **Technology:** React 18, TailwindCSS, @solana/wallet-adapter
- **Bundle Size:** <50KB gzipped
- **Hosting:** NPM → jsDelivr CDN
- **State Management:** React Context + useReducer

#### Backend API
- **Technology:** Node.js 20, Fastify 5, SQLite, WebSocket
- **Hosting:** Render/Railway (free tier)
- **Database:** SQLite (file-based, <10k merchants)
- **Gateway Integration:** Direct API calls (no SDK available yet)

#### Sanctum Gateway
- **Endpoints:**
  - `POST https://tpg.sanctum.so/mainnet-beta?apiKey={key}` (optimizeTransaction)
  - `POST https://tpg.sanctum.so/v1/mainnet-beta?apiKey={key}` (sendTransaction)
- **Configuration:**
  ```json
  {
    "useDualSubmission": true,
    "jitoTipLamports": 10000,
    "dynamicComputeUnits": true,
    "maxRetries": 2,
    "priorityLevel": "high"
  }
  ```

#### Solana Blockchain
- **Network:** mainnet-beta
- **Token Mints:**
  - USDC: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`
  - USDT: `Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB`
- **Programs:** SPL Token Program, Associated Token Account Program

---

### Data Flow

#### Payment Flow (Step-by-Step)

```
1. Customer clicks "Pay with Crypto" on merchant site
   ↓
2. PayFlow widget loads (500ms)
   ↓
3. Customer clicks "Connect Wallet"
   ↓
4. Phantom/Backpack popup opens → Customer approves connection
   ↓
5. Widget displays payment details (10 USDC)
   ↓
6. Customer clicks "Pay 10 USDC"
   ↓
7. Widget calls Backend: POST /gateway/prepare
   Backend calls Gateway API: optimizeTransaction
   Backend returns unsigned transaction
   ↓
8. Widget calls wallet.signTransaction()
   Wallet popup → Customer approves
   ↓
9. Widget calls Backend: POST /gateway/send
   Backend calls Gateway API: sendTransaction (dual submission)
   Backend returns signature
   ↓
10. Widget shows "Processing..." + WebSocket connection
    ↓
11. Gateway sends transaction via RPC + Jito simultaneously
    ↓
12. Transaction confirms on Solana (RPC path succeeds)
    ↓
13. Gateway refunds Jito tip (cost savings!)
    ↓
14. Backend receives confirmation → Updates DB → Sends webhook to Gaian
    ↓
15. Widget shows "Payment Successful!" + cost savings
    ↓
16. Gaian backend verifies transaction → Triggers payout to merchant
```

---

## 7. API Specifications

### REST API Endpoints

#### `POST /gateway/prepare`
Optimize transaction before signing

**Request:**
```json
{
  "merchantId": "merchant_123",
  "amount": 10,
  "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  "customerWallet": "8zX..."
}
```

**Response:**
```json
{
  "transaction": "base64_tx",
  "blockhash": "Abc123...",
  "estimatedCost": {
    "computeUnits": 150000,
    "priorityFee": 0.0001
  }
}
```

---

#### `POST /gateway/send`
Submit signed transaction via Gateway

**Request:**
```json
{
  "signedTransaction": "base64_signed_tx",
  "merchantId": "merchant_123"
}
```

**Response:**
```json
{
  "signature": "5Z3k...",
  "status": "processing",
  "monitorUrl": "wss://..."
}
```

---

#### `GET /merchants/:id`
Get merchant details

**Response:**
```json
{
  "merchantId": "merchant_123",
  "name": "Anh's Coffee Shop",
  "settlementWallet": "8zX..."
}
```

---

### WebSocket Events

#### Connection: `WS /monitor?signature={sig}`

**Messages:**
```json
// Status update (every 500ms)
{
  "signature": "5Z3k...",
  "status": "processing|confirmed|failed",
  "confirmations": 0-32,
  "timestamp": 1698765432
}

// Confirmation event
{
  "signature": "5Z3k...",
  "status": "confirmed",
  "gatewayPath": "rpc",
  "jitoTipRefunded": true,
  "costSavings": 0.000098
}
```

---

### Gaian Webhook

#### `POST {gaianWebhookUrl}`

**Payload:**
```json
{
  "signature": "5Z3k...",
  "merchantId": "merchant_123",
  "amount": 10000000,
  "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  "timestamp": 1698765434,
  "status": "confirmed"
}
```

**Expected Response:**
```json
{
  "received": true,
  "payoutTriggered": true
}
```

---

## 8. User Interface Requirements

### Design System
- **Colors:** Green primary (#22C55E), neutrals, USDC blue, USDT green
- **Typography:** Inter (body), JetBrains Mono (addresses)
- **Spacing:** 4px base unit system
- **Components:** Buttons, inputs, cards, modals, toasts
- **Animations:** 150-400ms durations, bounce/ease curves

### UI States (8 screens)

1. **widget-connect.html** - Wallet selection
2. **widget-payment.html** - Payment form
3. **widget-review.html** - Transaction review
4. **widget-processing.html** - Loading state
5. **widget-success.html** - Success screen
6. **widget-error.html** - Error handling
7. **dashboard-overview.html** - Analytics
8. **dashboard-transactions.html** - Transaction history

### Responsive Design
- **Mobile:** 320px-640px (full width, 48px touch targets)
- **Tablet:** 640px-1024px (480px fixed width)
- **Desktop:** 1024px+ (420px fixed width)

### Customization
```javascript
PayFlow.init({
  theme: {
    primaryColor: '#22C55E',
    fontFamily: 'Inter',
    borderRadius: '12px'
  }
});
```

---

## 9. Security & Compliance

### Security Measures

1. **Wallet Security**
   - Widget never handles private keys
   - Only calls `signTransaction()` (not `sendTransaction()`)
   - All signatures verified before acceptance

2. **API Security**
   - Gateway API key stored server-side (env vars)
   - Rate limiting: 100 req/min per IP
   - Input validation with JSON schemas
   - HTTPS only (no HTTP allowed)

3. **Data Privacy**
   - No PII storage (only wallet addresses)
   - Transaction data encrypted at rest (SQLite DB)
   - Webhook payloads signed with HMAC

4. **Transaction Security**
   - Signatures verified on-chain before webhook
   - Settlement wallet addresses validated via backend
   - Compute budget limits prevent resource exhaustion

### Compliance

**GDPR (if handling EU customers):**
- No PII collected (wallet addresses are pseudonymous)
- Transaction data retained for 90 days (configurable)
- User can request data deletion

**AML/KYC:**
- Not required for PayFlow (merchant responsibility)
- Gaian handles KYC for merchants

---

## 10. Success Metrics & KPIs

### Primary Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Transaction Success Rate** | 99.8% | Confirmed / Total transactions |
| **Cost Savings** | 90% | (Jito-only cost - Gateway cost) / Jito-only cost |
| **Transaction Speed** | <2s | Time from submission to confirmation |
| **Widget Load Time** | <500ms | Time to interactive (Lighthouse) |
| **API Response Time** | <200ms | p95 latency |

### Secondary Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Merchant Adoption** | 100+ | # of active merchants (post-hackathon) |
| **Transaction Volume** | 10k/month | # of successful transactions |
| **Customer Satisfaction** | >4.5/5 | User survey rating |
| **Widget Bounce Rate** | <10% | % users who abandon mid-flow |
| **Dashboard Engagement** | 50% | % merchants who use dashboard weekly |

---

## 11. Risks & Mitigation

### Technical Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| **Gateway API Downtime** | Low | High | Fallback to RPC-only mode, monitor Gateway status |
| **Wallet Adapter Bugs** | Medium | High | Test all 3 wallets extensively, error handling |
| **Solana Network Congestion** | Medium | Medium | Gateway handles this (core value prop) |
| **Bundle Size Bloat** | Low | Low | Regular bundle analysis, tree-shaking |
| **WebSocket Disconnects** | High | Low | Auto-reconnect logic, fallback to polling |

### Business Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| **Merchant Adoption** | Medium | High | Simple integration, clear value prop, Gaian partnership |
| **Gateway API Pricing** | Medium | Medium | Negotiate pricing, calculate ROI for merchants |
| **Regulatory Changes** | Low | High | Stay updated on crypto payment regulations |

### Hackathon Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| **Scope Creep** | High | High | Strict feature freeze Day 4, MVP-first approach |
| **Gateway SDK Issues** | Medium | Critical | Direct API fallback, contact Sanctum support |
| **Time Constraint** | High | Medium | Prioritize core features, skip polish |

---

## 12. Dependencies

### External Services

1. **Sanctum Gateway API**
   - **Status:** Required (blocking)
   - **API Key:** Needed from Sanctum team
   - **Fallback:** Direct RPC/Jito integration

2. **Solana RPC Provider**
   - **Options:** Helius, QuickNode, public RPC
   - **Cost:** Free tier sufficient for hackathon
   - **Fallback:** Multiple RPC endpoints

3. **Gaian Backend API**
   - **Status:** Required for webhook
   - **Endpoint:** TBD (provide webhook URL)
   - **Fallback:** Log webhooks for manual processing

### NPM Packages

**Frontend:**
- `@solana/web3.js` v1.95.0
- `@solana/wallet-adapter-react` v0.15.35
- `@solana/spl-token` v0.4.8
- `react` v18.3.1
- `tailwindcss` v3.4+

**Backend:**
- `fastify` v5.1+
- `@fastify/websocket` v11+
- `better-sqlite3` v11.7+
- `@solana/web3.js` v1.95.0

---

## 13. Development Roadmap

### Phase 1: Core Widget + Backend (Day 1-3)

**Day 1:**
- [ ] Initialize monorepo (pnpm workspaces)
- [ ] Setup Vite + React + TailwindCSS
- [ ] Setup Fastify + SQLite
- [ ] Implement wallet connection UI
- [ ] Create DB schema (merchants, transactions)

**Day 2:**
- [ ] Implement payment form UI
- [ ] Build transaction construction logic
- [ ] Integrate Gateway API (optimizeTransaction)
- [ ] Implement transaction signing flow

**Day 3:**
- [ ] Integrate Gateway API (sendTransaction)
- [ ] Implement WebSocket monitoring
- [ ] Build success/error UI states
- [ ] Test end-to-end flow

---

### Phase 2: Dashboard + Testing (Day 4)

**Day 4:**
- [ ] Build merchant dashboard UI
- [ ] Implement transaction history API
- [ ] Add analytics widgets
- [ ] Write integration tests
- [ ] Deploy to staging environment
- [ ] Test with real wallets and mainnet

---

### Phase 3: Documentation + Demo (Day 5)

**Day 5:**
- [ ] Deploy widget to NPM + jsDelivr
- [ ] Deploy backend to Render/Railway
- [ ] Create demo merchant website
- [ ] Record demo video (3-5 min)
- [ ] Write README and integration guide
- [ ] Submit to hackathon

---

### Post-Hackathon

**Week 1-2:**
- Migrate to PostgreSQL (if needed)
- Add more analytics features
- Implement merchant onboarding flow
- Setup monitoring (Sentry, DataDog)

**Month 1-3:**
- Production hardening (rate limiting, DDoS protection)
- Multi-token support (USDY, PYUSD)
- White-label customization
- Mobile app integration

---

## 14. Acceptance Criteria

### Must Have (Hackathon Demo)

- [ ] Full Gateway integration (optimizeTransaction + sendTransaction)
- [ ] Dual submission working (RPC + Jito backup)
- [ ] Wallet adapter integration (Phantom, Backpack, Solflare)
- [ ] Sign-only pattern (not sendTransaction)
- [ ] WebSocket real-time monitoring
- [ ] Success/error handling
- [ ] Cost savings calculation (show refunded Jito tips)
- [ ] Working demo (customer pays → merchant receives)
- [ ] Documentation (README, integration guide)
- [ ] Demo video (3-5 min)

### Should Have (Post-Hackathon)

- [ ] Merchant dashboard with analytics
- [ ] Transaction history with filters
- [ ] CSV export
- [ ] Mobile optimization
- [ ] Dark mode support
- [ ] Merchant onboarding flow

### Nice to Have (Future)

- [ ] Multi-token support
- [ ] QR code payments
- [ ] Recurring payments
- [ ] Invoice generation
- [ ] White-label branding

---

## 15. Out of Scope (for v1)

**Explicitly NOT building for hackathon:**
- Multi-chain support (Ethereum, Polygon, etc.)
- Fiat on/off ramp (Gaian handles this)
- Merchant KYC (Gaian handles this)
- Advanced analytics (heatmaps, funnels)
- White-label customization (post-hackathon)
- Mobile native apps (web widget only)
- Recurring payment subscriptions
- Invoice generation system
- Merchant support chat
- Admin panel for PayFlow team

---

## Appendix A: Glossary

**Terms:**
- **Sanctum Gateway:** Transaction optimization service that routes via RPC and Jito simultaneously
- **Dual Submission:** Sending transactions via both RPC and Jito at the same time
- **Jito Tip:** Payment to Jito validators for priority transaction inclusion
- **SPL Token:** Solana Program Library token (e.g., USDC, USDT)
- **ATA:** Associated Token Account (wallet's token account for specific mint)
- **Signature:** Unique transaction identifier on Solana blockchain
- **Blockhash:** Recent block hash required for transaction validity
- **Compute Units:** Solana's measure of computational work
- **Priority Fee:** Additional fee to prioritize transaction

---

## Appendix B: Contact Information

**Sanctum Support:**
- Telegram: https://t.me/sanctum_dev
- Docs: https://gateway.sanctum.so/docs

**Gaian Integration:**
- Webhook endpoint: TBD (provide URL)
- Contact: Product team

**PayFlow Team:**
- GitHub: https://github.com/payflow-solana
- Twitter: @payflow_sol

---

## Appendix C: References

**Documentation:**
- Sanctum Gateway API: https://gateway.sanctum.so/docs/endpoints
- Solana Wallet Adapter: https://github.com/solana-labs/wallet-adapter
- Solana Web3.js: https://solana-labs.github.io/solana-web3.js/
- SPL Token: https://spl.solana.com/token

**Design References:**
- Stripe Checkout: https://stripe.com/payments/checkout
- RainbowKit: https://www.rainbowkit.com/
- Phantom Wallet: https://phantom.app/

**Tech Stack:**
- React: https://react.dev/
- Vite: https://vitejs.dev/
- Fastify: https://fastify.dev/
- TailwindCSS: https://tailwindcss.com/

---

**Document Version:** 1.0
**Status:** Approved for Implementation
**Next Review:** Post-hackathon (Day 6)
