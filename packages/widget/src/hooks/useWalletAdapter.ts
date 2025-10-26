import { useCallback } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import type { Transaction } from '@solana/web3.js';
import { ErrorCodes, PayFlowError } from '@/types';

/**
 * Custom hook for wallet adapter functionality
 */
export function useWalletAdapter() {
  const {
    wallet,
    publicKey,
    connected,
    connecting,
    connect,
    disconnect,
    signTransaction,
  } = useWallet();

  /**
   * Connect to wallet
   */
  const connectWallet = useCallback(async () => {
    try {
      await connect();
    } catch (error) {
      console.error('Wallet connection failed:', error);
      throw new PayFlowError(
        'Failed to connect wallet. Please try again.',
        ErrorCodes.WALLET_CONNECTION_FAILED
      );
    }
  }, [connect]);

  /**
   * Disconnect wallet
   */
  const disconnectWallet = useCallback(async () => {
    try {
      await disconnect();
    } catch (error) {
      console.error('Wallet disconnection failed:', error);
    }
  }, [disconnect]);

  /**
   * Sign transaction (NOT send)
   */
  const signTx = useCallback(
    async (transaction: Transaction): Promise<Transaction> => {
      if (!connected || !publicKey) {
        throw new PayFlowError(
          'Wallet not connected. Please connect your wallet first.',
          ErrorCodes.WALLET_NOT_CONNECTED
        );
      }

      if (!signTransaction) {
        throw new PayFlowError(
          'Wallet does not support transaction signing.',
          ErrorCodes.WALLET_CONNECTION_FAILED
        );
      }

      try {
        const signed = await signTransaction(transaction);
        return signed;
      } catch (error) {
        console.error('Transaction signing failed:', error);

        // Check if user rejected the transaction
        if (error instanceof Error && error.message.includes('rejected')) {
          throw new PayFlowError(
            'Transaction rejected by user.',
            ErrorCodes.TRANSACTION_REJECTED
          );
        }

        throw new PayFlowError(
          'Failed to sign transaction. Please try again.',
          ErrorCodes.TRANSACTION_FAILED
        );
      }
    },
    [connected, publicKey, signTransaction]
  );

  return {
    wallet: wallet?.adapter.name || null,
    publicKey,
    connected,
    connecting,
    connectWallet,
    disconnectWallet,
    signTx,
  };
}
