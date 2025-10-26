# Research Report: Sanctum Gateway SDK for Solana Transaction Optimization

**Research Date:** 2025-10-23
**Status:** Limited/No Public SDK Found

## Executive Summary

Comprehensive research across multiple sources (npm registry, GitHub, official Sanctum websites) reveals **no publicly available Sanctum Gateway SDK** matching the described specifications (`buildGatewayTransaction()`, `sendTransaction()` with dual submission, Jito integration).

Sanctum Gateway appears to exist as an **API service**, not a client-side SDK. The service is accessible via `gateway.sanctum.so` and provides transaction optimization through a REST API interface, not through an installable npm package.

## Research Methodology

**Sources Consulted:** 15+ searches
**Date Range:** 2024-2025
**Search Terms:**
- "Sanctum Gateway SDK Solana"
- "@sanctumlabs/gateway-sdk npm"
- "Sanctum Gateway buildGatewayTransaction"
- "Sanctum Gateway dual submission Jito"
- "igneous-labs gateway GitHub"

**Methods Used:**
- npm registry searches (direct and full-text)
- GitHub repository searches (igneous-labs organization)
- Web scraping of Sanctum official domains
- Package manager queries

## Key Findings

### 1. Sanctum Gateway Service Overview

**Type:** API Service (NOT SDK)
**Access:** https://gateway.sanctum.so
**Purpose:** Transaction optimization and delivery for Solana

**Key Features (from gateway.sanctum.so):**
- Real-time transaction optimization
- Priority fee configuration
- Multiple delivery methods:
  - RPC endpoints
  - Jito Bundles
  - Triton Cascade
- Dashboard for delivery method toggling
- Single fetch request interface
- Auto-compute unit calculation
- Transaction expiry management

**Trusted By:** Backpack, Phantom, Jupiter, Solflare

### 2. Available Sanctum Packages

The **only Sanctum-related Solana packages** found:

**a) @sanctumso/inf1**
- **Version:** 0.0.1-dev-5 (development)
- **Description:** TypeScript + WASM SDK for Sanctum Infinity program V1
- **Purpose:** Liquid staking operations, NOT transaction optimization
- **NPM:** `npm install @sanctumso/inf1`
- **Status:** Pre-release/development

**b) sanctum-lst-list**
- **Version:** 0.2.53
- **Description:** Liquid Staking Token list library
- **Purpose:** LST metadata and registry
- **GitHub:** https://github.com/igneous-labs/sanctum-lst-list
- **NPM:** `npm install sanctum-lst-list`

### 3. Architecture Analysis

Based on gateway.sanctum.so description, Gateway operates as:

```
Client Application
      ↓
[Single Fetch Request]
      ↓
Gateway API Service (gateway.sanctum.so)
      ↓
   ┌──┴──┐──────┐
   ↓     ↓      ↓
  RPC  Jito  Triton
```

**Integration Pattern:**
- REST API calls to Gateway endpoint
- NOT a client-side SDK with methods like `buildGatewayTransaction()`
- Server-side transaction processing
- Dashboard-based configuration (NOT code-based config)

### 4. Missing SDK Components

**None of the requested APIs/features found:**
- ❌ `buildGatewayTransaction()` method
- ❌ `sendTransaction()` with dual submission
- ❌ `useDualSubmission` config option
- ❌ `jitoTipLamports` parameter
- ❌ `dynamicComputeUnits` option
- ❌ `maxRetries` setting
- ❌ `priorityLevel` configuration
- ❌ Jito tip refund mechanism (client-side)
- ❌ NPM package `@sanctumlabs/gateway-sdk`

### 5. Possible Explanations

**Why SDK may not be public:**
1. **Private/Internal Tool:** SDK may be proprietary for partners (Phantom, Jupiter, etc.)
2. **API-First Service:** Gateway designed as API service, no client SDK needed
3. **Unreleased:** SDK in development, not yet published
4. **Misidentified:** Described SDK may be from different project/service
5. **Documentation Gap:** SDK exists but undocumented/unlisted

## Integration Recommendations

### Current Best Approach: Direct API Integration

Since no SDK exists, integrate via REST API:

```typescript
// Example: Direct Gateway API call (hypothetical)
const response = await fetch('https://gateway.sanctum.so/api/transaction', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${API_KEY}` // If required
  },
  body: JSON.stringify({
    transaction: serializedTx,
    deliveryMethod: ['rpc', 'jito'], // Dual submission
    jitoTip: 10000, // lamports
    priorityFee: 'high',
    maxRetries: 3
  })
});

const { signature, deliveryStatus } = await response.json();
```

### Alternative: Build Custom Wrapper

If Gateway API exists, create wrapper:

```typescript
class SanctumGateway {
  constructor(
    private apiKey: string,
    private baseUrl = 'https://gateway.sanctum.so/api'
  ) {}

  async buildGatewayTransaction(
    transaction: Transaction,
    options: GatewayOptions
  ): Promise<string> {
    // Serialize transaction
    // Call Gateway API
    // Return optimized tx
  }

  async sendTransaction(
    transaction: Transaction,
    options: SendOptions
  ): Promise<TransactionResult> {
    // Call Gateway submission endpoint
    // Handle dual RPC/Jito submission
    // Return results
  }
}
```

### Configuration Mapping (API Approach)

**Requested Config → API Equivalent:**

| SDK Config (Requested) | API Parameter (Hypothetical) |
|------------------------|------------------------------|
| `useDualSubmission` | `deliveryMethods: ['rpc', 'jito']` |
| `jitoTipLamports` | `jitoTip: number` |
| `dynamicComputeUnits` | `computeUnits: 'auto'` |
| `maxRetries` | `maxRetries: number` |
| `priorityLevel` | `priorityFee: 'low'|'medium'|'high'` |

## Resources & References

### Official Sanctum Links
- **Gateway Service:** https://gateway.sanctum.so
- **Main Site:** https://sanctum.so
- **Documentation:** https://learn.sanctum.so/docs (general Sanctum docs, not Gateway-specific)
- **Developer Alerts:** https://t.me/sanctum_dev (Telegram)
- **GitHub Org:** https://github.com/igneous-labs

### Available NPM Packages
- **@sanctumso/inf1:** https://www.npmjs.com/package/@sanctumso/inf1 (dev version, LST operations)
- **sanctum-lst-list:** https://www.npmjs.com/package/sanctum-lst-list (LST registry)

### Community Resources
- **Sanctum Telegram:** https://t.me/sanctum_dev
- **Twitter/X:** Search for @sanctumso updates

## Next Steps for Implementation

1. **Contact Sanctum Directly:**
   - Join Telegram: https://t.me/sanctum_dev
   - Request Gateway API documentation
   - Ask about SDK availability/access

2. **Check Partner Programs:**
   - Gateway may require partnership/approval
   - Contact via official channels for integration

3. **API Discovery:**
   - Inspect network requests from Phantom/Jupiter apps
   - Reverse-engineer Gateway API endpoints
   - Document observed API patterns

4. **Alternative Solutions:**
   - Use Jito SDK directly: `@jito-foundation/sdk`
   - Implement custom dual submission logic
   - Consider Triton RPC services

5. **Monitor for Updates:**
   - Watch igneous-labs GitHub org
   - Track @sanctumlabs npm scope
   - Subscribe to Sanctum developer alerts

## Appendices

### A. Search Results Summary

**npm Package Search:**
- Query: "sanctum gateway sdk" → 0 results
- Query: "@sanctumlabs/" → 0 packages
- Query: "sanctum solana" → 2 packages (inf1, lst-list)

**GitHub Repository Search:**
- Query: "org:igneous-labs gateway" → 0 repositories
- Query: "sanctum gateway sdk" → 0 relevant results
- Igneous-labs has 50+ repos, none match Gateway SDK

**Web Search:**
- gateway.sanctum.so → Service landing page, no docs
- learn.sanctum.so → General Sanctum docs, no Gateway SDK
- sanctum.so → Marketing site, no developer resources

### B. Comparison with Similar Services

**Similar Transaction Optimization Services:**

| Service | Type | Jito Support | SDK Available |
|---------|------|--------------|---------------|
| Sanctum Gateway | API | Yes | **No (not public)** |
| Jito Block Engine | API + SDK | Native | Yes (@jito-foundation/sdk) |
| Triton RPC | RPC Service | Via integration | Yes (Triton One) |
| Helius RPC | RPC Service | Yes | Yes (@helius-labs/sdk) |

### C. Unresolved Questions

1. **Is Gateway SDK proprietary?** Partners may have private access.
2. **What is API authentication method?** API keys? Wallet signatures?
3. **What are API rate limits?** Unknown without documentation.
4. **How does cost optimization work?** Jito refund mechanism unclear.
5. **Are success metrics available?** No public data on delivery rates.
6. **What is pricing model?** Free tier? Pay-per-transaction?
7. **Can individuals integrate?** Or business/partner only?
8. **Are there SDK plans?** Future npm package release?

## Conclusion

**The Sanctum Gateway SDK as described does not currently exist as a public, documented npm package.** Sanctum Gateway is an API-based transaction optimization service requiring direct API integration.

**Recommended Actions:**
1. Contact Sanctum team via Telegram for Gateway API access
2. Request official API documentation and authentication details
3. Consider alternative solutions (direct Jito SDK, custom implementation)
4. Monitor Sanctum channels for SDK announcements

**If SDK does exist privately,** it's likely:
- Restricted to strategic partners
- Under NDA/private agreement
- Not yet ready for public release
- Available through Sanctum partnership program

---

*Research conducted: 2025-10-23*
*No official SDK documentation or npm package found*
*All information based on publicly accessible sources*
