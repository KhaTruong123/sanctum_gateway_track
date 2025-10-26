/**
 * Gaian API Integration Service
 * Integrates with Gaian Network's payment infrastructure
 * Docs: https://developer.gaian.network/
 */

interface GaianConfig {
  apiKey: string;
  baseUrl: string; // dev-payments.gaian-dev.network or payments.gaian-dev.network
}

interface VerifyOrderResponse {
  success: boolean;
  status: string;
  message?: string;
}

interface OrderStatusResponse {
  orderId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  amount: number;
  fiatCurrency: string;
  cryptoCurrency: string;
  chain: string;
  merchantAddress: string;
}

export class GaianService {
  private config: GaianConfig;

  constructor(config: GaianConfig) {
    this.config = config;
  }

  /**
   * Verify order with Gaian after transaction confirmation
   * POST /api/v1/verifyOrder
   */
  async verifyOrder(orderId: string, transactionSignature: string): Promise<VerifyOrderResponse> {
    const url = `https://${this.config.baseUrl}/api/v1/verifyOrder`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.config.apiKey,
        },
        body: JSON.stringify({
          orderId,
          transactionProof: transactionSignature,
        }),
      });

      if (!response.ok) {
        throw new Error(`Gaian API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json() as VerifyOrderResponse;
      return data;
    } catch (error: any) {
      console.error('Gaian verifyOrder failed:', error);
      throw new Error(`Failed to verify order with Gaian: ${error.message}`);
    }
  }

  /**
   * Check order status with Gaian
   * GET /api/v1/status?orderId={orderId}
   */
  async getOrderStatus(orderId: string): Promise<OrderStatusResponse> {
    const url = `https://${this.config.baseUrl}/api/v1/status?orderId=${orderId}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-api-key': this.config.apiKey,
        },
      });

      if (!response.ok) {
        throw new Error(`Gaian API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json() as OrderStatusResponse;
      return data;
    } catch (error: any) {
      console.error('Gaian getOrderStatus failed:', error);
      throw new Error(`Failed to get order status from Gaian: ${error.message}`);
    }
  }

  /**
   * Retry verification with exponential backoff
   */
  async verifyOrderWithRetry(
    orderId: string,
    transactionSignature: string,
    maxRetries = 5
  ): Promise<boolean> {
    const retryDelays = [1000, 2000, 4000, 8000, 16000]; // Exponential backoff

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const result = await this.verifyOrder(orderId, transactionSignature);

        if (result.success) {
          console.log(`Gaian order verified successfully: ${orderId}`);
          return true;
        }

        // If not successful but no error thrown, log and retry
        console.warn(`Gaian verification attempt ${attempt + 1} not successful:`, result);
      } catch (error: any) {
        console.error(`Gaian verification error (attempt ${attempt + 1}):`, error);

        // If it's a 4xx error, don't retry
        if (error.message.includes('400') || error.message.includes('404')) {
          console.error('Client error, not retrying');
          return false;
        }
      }

      // Wait before retry (except on last attempt)
      if (attempt < maxRetries - 1) {
        await this.delay(retryDelays[attempt]);
      }
    }

    console.error(`Gaian verification failed after ${maxRetries} attempts: ${orderId}`);
    return false;
  }

  /**
   * Delay helper for retry logic
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Parse Gaian QR code to extract order information
 * QR format varies - this is a placeholder implementation
 */
export function parseGaianQR(qrString: string): {
  orderId: string;
  amount: number;
  currency: string;
  merchantAddress: string;
} | null {
  try {
    // Placeholder - actual QR format needs to be confirmed with Gaian
    // Possible formats:
    // - JSON string
    // - URL with query params
    // - Custom encoded string

    // Example: gaian://pay?orderId=123&amount=100&currency=VND&merchant=8zX...
    if (qrString.startsWith('gaian://pay')) {
      const url = new URL(qrString);
      return {
        orderId: url.searchParams.get('orderId')!,
        amount: parseFloat(url.searchParams.get('amount')!),
        currency: url.searchParams.get('currency')!,
        merchantAddress: url.searchParams.get('merchant')!,
      };
    }

    // Example: JSON string
    const parsed = JSON.parse(qrString);
    return {
      orderId: parsed.orderId,
      amount: parsed.amount,
      currency: parsed.currency,
      merchantAddress: parsed.merchantAddress,
    };
  } catch (error) {
    console.error('Failed to parse Gaian QR code:', error);
    return null;
  }
}
