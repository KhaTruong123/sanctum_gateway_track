import { useState, useCallback } from 'react';
import { Transaction } from '@solana/web3.js';
import { apiClient } from '@/lib/api-client';
import { useWalletAdapter } from './useWalletAdapter';
import type { PaymentFormData, TransactionDetails } from '@/types';
import { ErrorCodes, PayFlowError, TOKEN_MINTS } from '@/types';

/**
 * Custom hook for transaction management
 */
export function useTransaction() {
  const { publicKey, signTx } = useWalletAdapter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  /**
   * Build and sign transaction
   */
  const buildAndSignTransaction = useCallback(
    async (paymentData: PaymentFormData): Promise<string> => {
      if (!publicKey) {
        throw new PayFlowError(
          'Wallet not connected',
          ErrorCodes.WALLET_NOT_CONNECTED
        );
      }

      setLoading(true);
      setError(null);

      try {
        // Step 1: Prepare transaction via backend
        const prepareResponse = await apiClient.prepareTransaction({
          merchantId: paymentData.merchantId,
          amount: paymentData.amount,
          tokenMint: TOKEN_MINTS[paymentData.token],
          customerWallet: publicKey.toBase58(),
          config: {
            useDualSubmission: true,
            jitoTipLamports: 10000,
          },
        });

        // Step 2: Deserialize transaction
        const transactionBuffer = Buffer.from(prepareResponse.transaction, 'base64');
        const transaction = Transaction.from(transactionBuffer);

        // Step 3: Sign transaction with wallet
        const signedTransaction = await signTx(transaction);

        // Step 4: Serialize signed transaction to base64
        const serializedTransaction = signedTransaction.serialize().toString('base64');

        setLoading(false);
        return serializedTransaction;
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setError(error);
        setLoading(false);
        throw error;
      }
    },
    [publicKey, signTx]
  );

  /**
   * Send signed transaction to backend
   */
  const sendSignedTransaction = useCallback(
    async (signedTransaction: string, merchantId: string): Promise<TransactionDetails> => {
      setLoading(true);
      setError(null);

      try {
        // Send via Gateway API
        const response = await apiClient.sendTransaction({
          signedTransaction,
          merchantId,
        });

        setLoading(false);
        return {
          signature: response.signature,
          status: response.status,
          confirmations: 0,
          gatewayPath: response.gatewayPath,
        };
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setError(error);
        setLoading(false);
        throw error;
      }
    },
    []
  );

  /**
   * Complete payment flow: build, sign, and send
   */
  const executePayment = useCallback(
    async (paymentData: PaymentFormData): Promise<TransactionDetails> => {
      try {
        // Step 1: Build and sign transaction
        const signedTransaction = await buildAndSignTransaction(paymentData);

        // Step 2: Send to backend
        const result = await sendSignedTransaction(signedTransaction, paymentData.merchantId);

        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        throw error;
      }
    },
    [buildAndSignTransaction, sendSignedTransaction]
  );

  return {
    loading,
    error,
    buildAndSignTransaction,
    sendSignedTransaction,
    executePayment,
  };
}
