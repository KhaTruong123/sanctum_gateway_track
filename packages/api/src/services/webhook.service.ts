import crypto from 'crypto';

interface WebhookPayload {
  signature: string;
  merchantId: string;
  amount: number;
  tokenMint: string;
  customerWallet: string;
  timestamp: number;
  status: 'confirmed';
  gatewayPath?: string;
}

export class WebhookService {
  private gaianUrl: string;
  private webhookSecret: string;

  constructor(gaianUrl: string, webhookSecret: string) {
    this.gaianUrl = gaianUrl;
    this.webhookSecret = webhookSecret;
  }

  /**
   * Send webhook to Gaian backend when transaction is confirmed
   */
  async sendTransactionWebhook(payload: WebhookPayload): Promise<boolean> {
    // Create HMAC signature for webhook verification
    const signature = this.createSignature(payload);

    const maxRetries = 5;
    const retryDelays = [1000, 2000, 4000, 8000, 16000]; // Exponential backoff

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await fetch(this.gaianUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Webhook-Signature': signature,
            'X-Webhook-Timestamp': payload.timestamp.toString(),
          },
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          console.log(`Webhook sent successfully: ${payload.signature}`);
          return true;
        }

        // If 4xx error, don't retry (client error)
        if (response.status >= 400 && response.status < 500) {
          console.error(`Webhook failed (client error): ${response.status} ${response.statusText}`);
          return false;
        }

        // If 5xx error, retry
        console.warn(`Webhook attempt ${attempt + 1} failed: ${response.status}`);
      } catch (error) {
        console.error(`Webhook error (attempt ${attempt + 1}):`, error);
      }

      // Wait before retry (except on last attempt)
      if (attempt < maxRetries - 1) {
        await this.delay(retryDelays[attempt]);
      }
    }

    console.error(`Webhook failed after ${maxRetries} attempts: ${payload.signature}`);
    return false;
  }

  /**
   * Create HMAC SHA-256 signature for webhook payload
   */
  private createSignature(payload: WebhookPayload): string {
    const payloadString = JSON.stringify(payload);
    const hmac = crypto.createHmac('sha256', this.webhookSecret);
    hmac.update(payloadString);
    return hmac.digest('hex');
  }

  /**
   * Verify webhook signature (for receiving webhooks from Gaian)
   */
  verifySignature(payload: any, signature: string): boolean {
    const expectedSignature = this.createSignature(payload);
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  }

  /**
   * Delay helper for retry logic
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
