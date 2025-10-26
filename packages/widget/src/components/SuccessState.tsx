import type { TransactionDetails, PaymentFormData } from '@/types';
import { TOKENS } from '@/types';

interface SuccessStateProps {
  transaction: TransactionDetails;
  paymentData: PaymentFormData;
  onClose: () => void;
}

/**
 * Success state screen
 * Shows transaction confirmation with signature and cost savings
 */
export function SuccessState({ transaction, paymentData, onClose }: SuccessStateProps) {
  const selectedToken = TOKENS[paymentData.token];
  const explorerUrl = `https://solscan.io/tx/${transaction.signature}`;

  // Calculate cost savings display
  const costSavings = transaction.costSavings || 0;
  const jitoTipRefunded = transaction.jitoTipRefunded || false;

  return (
    <div className="pf-flex pf-flex-col pf-items-center pf-gap-6 pf-p-8">
      {/* Animated Checkmark */}
      <div className="pf-relative">
        <svg
          className="pf-w-24 pf-h-24"
          viewBox="0 0 100 100"
          fill="none"
        >
          {/* Circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="#22C55E"
            className="animate-checkmark-circle"
            style={{
              transformOrigin: 'center',
            }}
          />
          {/* Checkmark */}
          <path
            d="M30 50 L42 62 L70 34"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-checkmark-path"
            style={{
              strokeDasharray: 100,
              strokeDashoffset: 100,
            }}
          />
        </svg>
      </div>

      {/* Success Message */}
      <div className="pf-text-center">
        <h2 className="pf-h2 pf-text-success-700 pf-mb-2">Payment Successful!</h2>
        <p className="pf-body pf-text-gray-600">
          Your payment of {paymentData.amount.toFixed(2)} {selectedToken.symbol} has been confirmed
        </p>
      </div>

      {/* Transaction Details */}
      <div className="pf-w-full pf-bg-gray-50 pf-rounded-lg pf-p-4 pf-space-y-3">
        {/* Signature */}
        <div>
          <p className="pf-label pf-mb-2">Transaction Signature</p>
          <div className="pf-flex pf-items-center pf-gap-2">
            <p className="pf-mono pf-text-sm pf-text-gray-900 pf-flex-1 pf-truncate">
              {transaction.signature.slice(0, 8)}...{transaction.signature.slice(-8)}
            </p>
            <button
              onClick={() => navigator.clipboard.writeText(transaction.signature)}
              className="pf-p-2 hover:pf-bg-gray-200 pf-rounded pf-transition-colors"
              title="Copy signature"
            >
              <svg className="pf-w-4 pf-h-4 pf-text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Gateway Path */}
        {transaction.gatewayPath && (
          <div className="pf-flex pf-justify-between pf-items-center pf-pt-3 pf-border-t pf-border-gray-200">
            <span className="pf-text-sm pf-text-gray-500">Confirmed via</span>
            <span className="pf-text-sm pf-font-medium pf-text-gray-900">
              {transaction.gatewayPath === 'rpc' ? 'RPC' : 'Jito'}
            </span>
          </div>
        )}

        {/* Confirmations */}
        <div className="pf-flex pf-justify-between pf-items-center pf-pt-3 pf-border-t pf-border-gray-200">
          <span className="pf-text-sm pf-text-gray-500">Confirmations</span>
          <span className="pf-text-sm pf-font-medium pf-text-gray-900">
            {transaction.confirmations || 32}
          </span>
        </div>
      </div>

      {/* Cost Savings */}
      {jitoTipRefunded && costSavings > 0 && (
        <div className="pf-w-full pf-bg-success-50 pf-rounded-lg pf-p-4 pf-flex pf-items-start pf-gap-3">
          <svg className="pf-w-5 pf-h-5 pf-text-success-600 pf-flex-shrink-0 pf-mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="pf-text-sm pf-font-medium pf-text-success-900">
              Saved ${(costSavings * 1000000).toFixed(6)} SOL
            </p>
            <p className="pf-text-xs pf-text-success-700 pf-mt-1">
              Jito tip refunded via Gateway optimization
            </p>
          </div>
        </div>
      )}

      {/* View on Explorer */}
      <a
        href={explorerUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="pf-w-full pf-flex pf-items-center pf-justify-center pf-gap-2 pf-py-3 pf-px-6 pf-border-2 pf-border-primary-500 pf-text-primary-600 pf-rounded-lg pf-font-medium hover:pf-bg-primary-50 pf-transition-colors"
      >
        View on Solscan
        <svg className="pf-w-4 pf-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      </a>

      {/* Done Button */}
      <button
        onClick={onClose}
        className="pf-w-full pf-bg-primary-500 pf-text-white pf-py-4 pf-px-6 pf-rounded-lg pf-font-semibold hover:pf-bg-primary-600 pf-transition-all pf-duration-150"
      >
        Done
      </button>
    </div>
  );
}
