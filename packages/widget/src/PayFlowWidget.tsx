/**
 * PayFlow Widget - Main Component
 * Embeddable checkout widget for Solana stablecoin payments via Sanctum Gateway
 */

import { useMemo, useState, useEffect } from 'react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
} from '@solana/wallet-adapter-wallets';
import { clusterApiUrl } from '@solana/web3.js';
import type { PayFlowConfig, Merchant, PaymentFormData, TransactionDetails, WidgetState } from './types';
import { ApiClient } from './lib/api-client';

// Components
import { WalletConnect } from './components/WalletConnect';
import { PaymentForm } from './components/PaymentForm';
import { TransactionReview } from './components/TransactionReview';
import { ProcessingState } from './components/ProcessingState';
import { SuccessState } from './components/SuccessState';
import { ErrorState } from './components/ErrorState';

// Hooks
import { useWalletAdapter } from './hooks/useWalletAdapter';
import { useTransaction } from './hooks/useTransaction';
import { useWebSocket } from './hooks/useWebSocket';

// Styles
import './styles/globals.css';
import '@solana/wallet-adapter-react-ui/styles.css';

export interface PayFlowWidgetProps {
  config: PayFlowConfig;
}

/**
 * Inner widget component (wrapped with wallet providers)
 */
function PayFlowWidgetInner({ config }: PayFlowWidgetProps) {
  const { connected } = useWalletAdapter();
  const { executePayment, loading: txLoading } = useTransaction();

  // Widget state
  const [state, setState] = useState<WidgetState>('connect');
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [paymentData, setPaymentData] = useState<PaymentFormData | null>(null);
  const [transaction, setTransaction] = useState<TransactionDetails | null>(null);
  const [error, setError] = useState<Error | null>(null);

  // WebSocket for transaction monitoring
  const { transactionDetails } = useWebSocket(
    transaction?.signature || null,
    config.apiUrl || 'http://localhost:3000'
  );

  // Fetch merchant on mount
  useEffect(() => {
    const fetchMerchant = async () => {
      try {
        const client = new ApiClient(config.apiUrl);
        const merchantData = await client.getMerchant(config.merchantId);
        setMerchant(merchantData);
      } catch (err) {
        console.error('Failed to fetch merchant:', err);
        setError(err instanceof Error ? err : new Error('Failed to load merchant'));
        setState('error');
      }
    };

    fetchMerchant();
  }, [config.merchantId, config.apiUrl]);

  // Auto-advance to payment when wallet connects
  useEffect(() => {
    if (connected && state === 'connect' && merchant) {
      setState('payment');
    }
  }, [connected, state, merchant]);

  // Update transaction when WebSocket receives updates
  useEffect(() => {
    if (transactionDetails) {
      setTransaction(transactionDetails);

      if (transactionDetails.status === 'confirmed') {
        setState('success');
        config.onSuccess?.(transactionDetails.signature);
      } else if (transactionDetails.status === 'failed') {
        setState('error');
        setError(new Error(transactionDetails.error || 'Transaction failed'));
        config.onError?.(new Error(transactionDetails.error || 'Transaction failed'));
      }
    }
  }, [transactionDetails, config]);

  /**
   * Handle payment form submission
   */
  const handlePaymentSubmit = (data: PaymentFormData) => {
    setPaymentData(data);
    setState('review');
  };

  /**
   * Handle payment confirmation
   */
  const handleConfirmPayment = async () => {
    if (!paymentData) return;

    try {
      setState('processing');
      const result = await executePayment(paymentData);
      setTransaction(result);
      // State will be updated by WebSocket
    } catch (err) {
      console.error('Payment error:', err);
      setError(err instanceof Error ? err : new Error('Payment failed'));
      setState('error');
      config.onError?.(err instanceof Error ? err : new Error('Payment failed'));
    }
  };

  /**
   * Handle close
   */
  const handleClose = () => {
    config.onClose?.();
  };

  /**
   * Handle retry after error
   */
  const handleRetry = () => {
    setError(null);
    if (connected) {
      setState(paymentData ? 'review' : 'payment');
    } else {
      setState('connect');
    }
  };

  /**
   * Handle back navigation
   */
  const handleBack = () => {
    if (state === 'payment') {
      setState('connect');
    } else if (state === 'review') {
      setState('payment');
    }
  };

  /**
   * Render content based on state
   */
  const renderContent = () => {
    switch (state) {
      case 'connect':
        return <WalletConnect onConnected={() => setState('payment')} />;

      case 'payment':
        if (!merchant) return <ProcessingState message="Loading merchant..." />;
        return (
          <PaymentForm
            merchant={merchant}
            onSubmit={handlePaymentSubmit}
            onBack={handleBack}
          />
        );

      case 'review':
        if (!merchant || !paymentData) return null;
        return (
          <TransactionReview
            merchant={merchant}
            paymentData={paymentData}
            onConfirm={handleConfirmPayment}
            onBack={handleBack}
            loading={txLoading}
          />
        );

      case 'processing':
        return <ProcessingState message="Sending via Sanctum Gateway..." />;

      case 'success':
        if (!transaction || !paymentData) return null;
        return (
          <SuccessState
            transaction={transaction}
            paymentData={paymentData}
            onClose={handleClose}
          />
        );

      case 'error':
        if (!error) return null;
        return (
          <ErrorState
            error={error}
            onRetry={handleRetry}
            onClose={handleClose}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="pf-widget pf-bg-white pf-rounded-xl pf-shadow-2xl pf-overflow-hidden pf-max-w-md pf-w-full">
      {renderContent()}
    </div>
  );
}

/**
 * Main PayFlow Widget with Wallet Providers
 */
export function PayFlowWidget({ config }: PayFlowWidgetProps) {
  // Determine network
  const network = config.network || 'devnet';
  const endpoint = useMemo(() => {
    if (network === 'devnet') return clusterApiUrl(WalletAdapterNetwork.Devnet);
    if (network === 'testnet') return clusterApiUrl(WalletAdapterNetwork.Testnet);
    return clusterApiUrl(WalletAdapterNetwork.Mainnet);
  }, [network]);

  // Setup wallet adapters
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter({ network: network as any }),
    ],
    [network]
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect={false}>
        <WalletModalProvider>
          <PayFlowWidgetInner config={config} />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

export default PayFlowWidget;
