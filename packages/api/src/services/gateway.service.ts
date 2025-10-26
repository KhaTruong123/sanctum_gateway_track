import { Connection, Transaction, VersionedTransaction } from '@solana/web3.js';

/**
 * Sanctum Gateway Service
 * Integrates with Sanctum Gateway API for transaction optimization and dual submission
 */

interface GatewayConfig {
  apiKey: string;
  baseUrl: string;
  network: string;
}

interface OptimizeTransactionRequest {
  transaction: string; // base64 encoded
  config?: {
    useDualSubmission?: boolean;
    jitoTipLamports?: number;
    dynamicComputeUnits?: boolean;
    maxRetries?: number;
    priorityLevel?: 'low' | 'medium' | 'high' | 'veryHigh';
  };
}

interface OptimizeTransactionResponse {
  transaction: string; // base64 optimized transaction
  estimatedCost: {
    computeUnits: number;
    priorityFee: number;
    jitoTip: number;
  };
}

interface SendTransactionRequest {
  transaction: string; // base64 signed transaction
  config?: {
    skipPreflight?: boolean;
    maxRetries?: number;
  };
}

interface SendTransactionResponse {
  signature: string;
  gatewayPath: 'rpc' | 'jito' | 'dual';
  submitted: boolean;
}

export class GatewayService {
  private config: GatewayConfig;
  private connection: Connection;

  constructor(config: GatewayConfig, connection: Connection) {
    this.config = config;
    this.connection = connection;
  }

  /**
   * Optimize transaction using Sanctum Gateway
   * Endpoint: POST https://tpg.sanctum.so/{network}?apiKey={key}
   */
  async optimizeTransaction(
    transaction: Transaction | VersionedTransaction,
    options?: OptimizeTransactionRequest['config']
  ): Promise<OptimizeTransactionResponse> {
    const serialized = Buffer.from(
      transaction.serialize({ requireAllSignatures: false })
    ).toString('base64');

    const url = `${this.config.baseUrl}/${this.config.network}?apiKey=${this.config.apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: Date.now(),
        method: 'optimizeTransaction',
        params: {
          transaction: serialized,
          config: {
            useDualSubmission: options?.useDualSubmission ?? true,
            jitoTipLamports: options?.jitoTipLamports ?? 10000,
            dynamicComputeUnits: options?.dynamicComputeUnits ?? true,
            maxRetries: options?.maxRetries ?? 2,
            priorityLevel: options?.priorityLevel ?? 'high',
          },
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gateway API error: ${response.statusText}`);
    }

    const data = await response.json() as any;

    if (data.error) {
      throw new Error(`Gateway error: ${data.error.message}`);
    }

    return data.result as OptimizeTransactionResponse;
  }

  /**
   * Send transaction via Sanctum Gateway with dual submission
   * Endpoint: POST https://tpg.sanctum.so/v1/{network}?apiKey={key}
   */
  async sendTransaction(
    signedTransaction: Transaction | VersionedTransaction,
    options?: SendTransactionRequest['config']
  ): Promise<SendTransactionResponse> {
    const serialized = Buffer.from(
      signedTransaction.serialize()
    ).toString('base64');

    const url = `${this.config.baseUrl}/v1/${this.config.network}?apiKey=${this.config.apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: Date.now(),
        method: 'sendTransaction',
        params: {
          transaction: serialized,
          config: {
            skipPreflight: options?.skipPreflight ?? false,
            maxRetries: options?.maxRetries ?? 2,
          },
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gateway API error: ${response.statusText}`);
    }

    const data = await response.json() as any;

    if (data.error) {
      throw new Error(`Gateway error: ${data.error.message}`);
    }

    return data.result as SendTransactionResponse;
  }

  /**
   * Fallback: Send transaction directly via RPC (if Gateway unavailable)
   */
  async sendTransactionRpcOnly(
    signedTransaction: Transaction | VersionedTransaction
  ): Promise<string> {
    const serialized = signedTransaction.serialize();

    const signature = await this.connection.sendRawTransaction(serialized, {
      skipPreflight: false,
      maxRetries: 3,
    });

    return signature;
  }

  /**
   * Check transaction confirmation status
   */
  async confirmTransaction(signature: string, maxAttempts = 30): Promise<boolean> {
    for (let i = 0; i < maxAttempts; i++) {
      const status = await this.connection.getSignatureStatus(signature);

      if (status.value?.confirmationStatus === 'confirmed' ||
          status.value?.confirmationStatus === 'finalized') {
        return true;
      }

      if (status.value?.err) {
        throw new Error(`Transaction failed: ${JSON.stringify(status.value.err)}`);
      }

      // Wait 500ms before next check
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    throw new Error('Transaction confirmation timeout');
  }

  /**
   * Get transaction details from blockchain
   */
  async getTransactionDetails(signature: string) {
    const tx = await this.connection.getTransaction(signature, {
      maxSupportedTransactionVersion: 0,
    });

    return tx;
  }
}

/**
 * Calculate cost savings from Jito tip refund
 */
export function calculateCostSavings(
  jitoTipLamports: number,
  jitoTipRefunded: boolean
): number {
  if (!jitoTipRefunded) return 0;

  // Convert lamports to SOL
  const LAMPORTS_PER_SOL = 1000000000;
  const tipInSol = jitoTipLamports / LAMPORTS_PER_SOL;

  return tipInSol;
}

/**
 * Determine which path succeeded (RPC vs Jito)
 * This is a placeholder - actual implementation depends on Gateway API response
 */
export function determineGatewayPath(
  gatewayResponse: SendTransactionResponse
): 'rpc' | 'jito' | 'dual' {
  return gatewayResponse.gatewayPath || 'dual';
}
