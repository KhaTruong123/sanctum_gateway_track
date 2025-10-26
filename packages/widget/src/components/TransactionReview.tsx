import type { PaymentFormData, Merchant } from '@/types';
import { TOKENS } from '@/types';

interface TransactionReviewProps {
  merchant: Merchant;
  paymentData: PaymentFormData;
  onConfirm: () => void;
  onBack: () => void;
  loading?: boolean;
}

/**
 * Transaction review screen
 * Shows payment details for final confirmation
 */
export function TransactionReview({
  merchant,
  paymentData,
  onConfirm,
  onBack,
  loading = false,
}: TransactionReviewProps) {
  const selectedToken = TOKENS[paymentData.token];

  return (
    <div className="pf-flex pf-flex-col pf-gap-6 pf-p-6">
      {/* Header */}
      <div>
        <button
          onClick={onBack}
          disabled={loading}
          className="pf-flex pf-items-center pf-gap-2 pf-text-gray-500 hover:pf-text-gray-700 pf-mb-4 pf-transition-colors disabled:pf-opacity-50 disabled:pf-cursor-not-allowed"
        >
          <svg className="pf-w-5 pf-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="pf-text-sm">Back</span>
        </button>
        <h2 className="pf-h2">Review Payment</h2>
        <p className="pf-body pf-text-gray-500 pf-mt-2">
          Please review your payment details before confirming
        </p>
      </div>

      {/* Amount Display */}
      <div className="pf-bg-gradient-to-br pf-from-primary-50 pf-to-primary-100 pf-rounded-xl pf-p-6 pf-text-center">
        <p className="pf-caption pf-text-primary-700 pf-mb-2">You're paying</p>
        <div className="pf-flex pf-items-center pf-justify-center pf-gap-3">
          <span className="pf-text-4xl pf-font-bold pf-text-primary-900">
            {paymentData.amount.toFixed(2)}
          </span>
          <span className="pf-text-2xl pf-font-semibold pf-text-primary-700">
            {selectedToken.symbol}
          </span>
        </div>
        <p className="pf-text-sm pf-text-primary-600 pf-mt-1">
          ≈ ${paymentData.amount.toFixed(2)} USD
        </p>
      </div>

      {/* Transaction Details */}
      <div className="pf-space-y-4">
        {/* Recipient */}
        <div className="pf-flex pf-justify-between pf-items-start pf-py-3 pf-border-b pf-border-gray-200">
          <span className="pf-text-sm pf-text-gray-500">To</span>
          <div className="pf-text-right">
            <p className="pf-text-sm pf-font-medium pf-text-gray-900">{merchant.name}</p>
            <p className="pf-mono pf-text-xs pf-text-gray-500 pf-mt-1">
              {paymentData.settlementWallet.slice(0, 4)}...{paymentData.settlementWallet.slice(-4)}
            </p>
          </div>
        </div>

        {/* Token */}
        <div className="pf-flex pf-justify-between pf-items-center pf-py-3 pf-border-b pf-border-gray-200">
          <span className="pf-text-sm pf-text-gray-500">Token</span>
          <span className="pf-text-sm pf-font-medium pf-text-gray-900">
            {selectedToken.name} ({selectedToken.symbol})
          </span>
        </div>

        {/* Network */}
        <div className="pf-flex pf-justify-between pf-items-center pf-py-3 pf-border-b pf-border-gray-200">
          <span className="pf-text-sm pf-text-gray-500">Network</span>
          <span className="pf-text-sm pf-font-medium pf-text-gray-900">Solana</span>
        </div>

        {/* Gateway Info */}
        <div className="pf-flex pf-justify-between pf-items-start pf-py-3">
          <span className="pf-text-sm pf-text-gray-500">Transaction Method</span>
          <div className="pf-text-right">
            <p className="pf-text-sm pf-font-medium pf-text-gray-900">Sanctum Gateway</p>
            <p className="pf-text-xs pf-text-gray-500 pf-mt-1">Dual submission (RPC + Jito)</p>
          </div>
        </div>
      </div>

      {/* Fees Info */}
      <div className="pf-bg-info-50 pf-rounded-lg pf-p-4 pf-flex pf-items-start pf-gap-3">
        <svg className="pf-w-5 pf-h-5 pf-text-info-500 pf-flex-shrink-0 pf-mt-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
        <div>
          <p className="pf-text-sm pf-font-medium pf-text-info-900">Save up to 90% on fees</p>
          <p className="pf-text-xs pf-text-info-700 pf-mt-1">
            Gateway refunds Jito tips when RPC succeeds
          </p>
        </div>
      </div>

      {/* Confirm Button */}
      <button
        onClick={onConfirm}
        disabled={loading}
        className="pf-w-full pf-bg-primary-500 pf-text-white pf-py-4 pf-px-6 pf-rounded-lg pf-font-semibold hover:pf-bg-primary-600 pf-transition-all pf-duration-150 hover:pf--translate-y-0.5 active:pf-translate-y-0 disabled:pf-opacity-50 disabled:pf-cursor-not-allowed disabled:pf-transform-none"
      >
        {loading ? 'Processing...' : `Pay ${paymentData.amount.toFixed(2)} ${selectedToken.symbol}`}
      </button>

      {/* Security Note */}
      <div className="pf-text-center pf-text-xs pf-text-gray-400">
        <p>Your wallet will ask you to approve this transaction</p>
      </div>
    </div>
  );
}
