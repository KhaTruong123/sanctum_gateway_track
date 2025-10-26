import type {
  Merchant,
  PrepareTransactionRequest,
  PrepareTransactionResponse,
  SendTransactionRequest,
  SendTransactionResponse,
  TransactionDetails,
} from '@/types';

const DEFAULT_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * API Client for PayFlow backend
 */
export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = DEFAULT_API_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Fetch merchant details
   */
  async getMerchant(merchantId: string): Promise<Merchant> {
    const response = await fetch(`${this.baseUrl}/merchants/${merchantId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Failed to fetch merchant' }));
      throw new Error(error.message || 'Failed to fetch merchant');
    }

    return response.json();
  }

  /**
   * Prepare transaction for signing
   */
  async prepareTransaction(
    request: PrepareTransactionRequest
  ): Promise<PrepareTransactionResponse> {
    const response = await fetch(`${this.baseUrl}/gateway/prepare`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Failed to prepare transaction' }));
      throw new Error(error.message || 'Failed to prepare transaction');
    }

    return response.json();
  }

  /**
   * Send signed transaction via Gateway
   */
  async sendTransaction(
    request: SendTransactionRequest
  ): Promise<SendTransactionResponse> {
    const response = await fetch(`${this.baseUrl}/gateway/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Failed to send transaction' }));
      throw new Error(error.message || 'Failed to send transaction');
    }

    return response.json();
  }

  /**
   * Get transaction status
   */
  async getTransactionStatus(signature: string): Promise<TransactionDetails> {
    const response = await fetch(`${this.baseUrl}/transactions/${signature}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Failed to fetch transaction status' }));
      throw new Error(error.message || 'Failed to fetch transaction status');
    }

    return response.json();
  }
}

/**
 * Default API client instance
 */
export const apiClient = new ApiClient();
