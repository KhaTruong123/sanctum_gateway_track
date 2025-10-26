interface ErrorStateProps {
  error: Error;
  onRetry: () => void;
  onClose: () => void;
}

/**
 * Error state screen
 * Shows error message with retry and close options
 */
export function ErrorState({ error, onRetry, onClose }: ErrorStateProps) {
  // Get user-friendly error message
  const getUserFriendlyMessage = (err: Error): string => {
    const message = err.message.toLowerCase();

    if (message.includes('insufficient')) {
      return 'You don\'t have enough tokens in your wallet to complete this payment.';
    }
    if (message.includes('rejected')) {
      return 'Transaction was rejected. Please try again when you\'re ready.';
    }
    if (message.includes('timeout')) {
      return 'Transaction timed out. Please check your network connection and try again.';
    }
    if (message.includes('network')) {
      return 'Network error occurred. Please check your internet connection.';
    }
    if (message.includes('not connected')) {
      return 'Wallet not connected. Please connect your wallet and try again.';
    }

    return err.message || 'An unexpected error occurred. Please try again.';
  };

  const friendlyMessage = getUserFriendlyMessage(error);

  return (
    <div className="pf-flex pf-flex-col pf-items-center pf-gap-6 pf-p-8">
      {/* Error Icon */}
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
            fill="#EF4444"
            opacity="0.1"
          />
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke="#EF4444"
            strokeWidth="4"
          />
          {/* X Mark */}
          <path
            d="M35 35 L65 65 M65 35 L35 65"
            stroke="#EF4444"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Error Message */}
      <div className="pf-text-center">
        <h2 className="pf-h2 pf-text-error-700 pf-mb-2">Payment Failed</h2>
        <p className="pf-body pf-text-gray-600 pf-max-w-sm">
          {friendlyMessage}
        </p>
      </div>

      {/* Error Details (collapsible) */}
      <details className="pf-w-full pf-bg-error-50 pf-rounded-lg pf-p-4">
        <summary className="pf-cursor-pointer pf-text-sm pf-font-medium pf-text-error-900 pf-flex pf-items-center pf-gap-2">
          <svg className="pf-w-4 pf-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Technical Details
        </summary>
        <div className="pf-mt-3 pf-pt-3 pf-border-t pf-border-error-200">
          <p className="pf-mono pf-text-xs pf-text-error-800 pf-break-all">
            {error.message}
          </p>
          {error.stack && (
            <pre className="pf-mono pf-text-xs pf-text-error-700 pf-mt-2 pf-overflow-x-auto">
              {error.stack}
            </pre>
          )}
        </div>
      </details>

      {/* Common Issues */}
      <div className="pf-w-full pf-bg-gray-50 pf-rounded-lg pf-p-4">
        <h3 className="pf-text-sm pf-font-medium pf-text-gray-900 pf-mb-3">Common Solutions</h3>
        <ul className="pf-space-y-2 pf-text-sm pf-text-gray-600">
          <li className="pf-flex pf-items-start pf-gap-2">
            <svg className="pf-w-4 pf-h-4 pf-text-gray-400 pf-flex-shrink-0 pf-mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Check your wallet balance and network connection</span>
          </li>
          <li className="pf-flex pf-items-start pf-gap-2">
            <svg className="pf-w-4 pf-h-4 pf-text-gray-400 pf-flex-shrink-0 pf-mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Make sure your wallet is unlocked and connected</span>
          </li>
          <li className="pf-flex pf-items-start pf-gap-2">
            <svg className="pf-w-4 pf-h-4 pf-text-gray-400 pf-flex-shrink-0 pf-mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Try a different RPC endpoint if network is congested</span>
          </li>
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="pf-w-full pf-space-y-3">
        <button
          onClick={onRetry}
          className="pf-w-full pf-bg-primary-500 pf-text-white pf-py-4 pf-px-6 pf-rounded-lg pf-font-semibold hover:pf-bg-primary-600 pf-transition-all pf-duration-150"
        >
          Try Again
        </button>
        <button
          onClick={onClose}
          className="pf-w-full pf-py-3 pf-px-6 pf-text-gray-600 pf-rounded-lg pf-font-medium hover:pf-bg-gray-100 pf-transition-colors"
        >
          Close
        </button>
      </div>

      {/* Support Link */}
      <div className="pf-text-center pf-text-xs pf-text-gray-400">
        <p>
          Need help? Contact{' '}
          <a
            href="mailto:support@payflow.io"
            className="pf-text-primary-600 hover:pf-text-primary-700 pf-underline"
          >
            support@payflow.io
          </a>
        </p>
      </div>
    </div>
  );
}
