interface ProcessingStateProps {
  message?: string;
}

/**
 * Processing state screen
 * Shows loading animation while transaction is being processed
 */
export function ProcessingState({ message = 'Sending via Sanctum Gateway...' }: ProcessingStateProps) {
  return (
    <div className="pf-flex pf-flex-col pf-items-center pf-justify-center pf-gap-6 pf-p-12 pf-min-h-[400px]">
      {/* Animated Spinner */}
      <div className="pf-relative">
        {/* Outer ring */}
        <div className="pf-w-24 pf-h-24 pf-rounded-full pf-border-4 pf-border-gray-200"></div>
        {/* Spinning ring */}
        <div className="pf-absolute pf-top-0 pf-left-0 pf-w-24 pf-h-24 pf-rounded-full pf-border-4 pf-border-primary-500 pf-border-t-transparent animate-spin"></div>
        {/* Center icon */}
        <div className="pf-absolute pf-top-1/2 pf-left-1/2 pf--translate-x-1/2 pf--translate-y-1/2">
          <svg className="pf-w-10 pf-h-10 pf-text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
      </div>

      {/* Message */}
      <div className="pf-text-center">
        <h3 className="pf-h3 pf-mb-2">{message}</h3>
        <p className="pf-body pf-text-gray-500">
          Please wait while we process your transaction
        </p>
      </div>

      {/* Dual Submission Indicator */}
      <div className="pf-bg-gray-50 pf-rounded-lg pf-p-4 pf-w-full pf-max-w-sm">
        <div className="pf-flex pf-items-start pf-gap-3">
          <div className="pf-flex-shrink-0 pf-mt-1">
            <div className="pf-w-2 pf-h-2 pf-rounded-full pf-bg-primary-500 animate-pulse"></div>
          </div>
          <div>
            <p className="pf-text-sm pf-font-medium pf-text-gray-900">Submitting transaction</p>
            <p className="pf-text-xs pf-text-gray-500 pf-mt-1">
              Sending via both RPC and Jito for maximum reliability
            </p>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="pf-w-full pf-max-w-sm pf-space-y-3">
        <div className="pf-flex pf-items-center pf-gap-3">
          <div className="pf-w-6 pf-h-6 pf-rounded-full pf-bg-primary-500 pf-flex pf-items-center pf-justify-center">
            <svg className="pf-w-4 pf-h-4 pf-text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="pf-text-sm pf-text-gray-900">Transaction signed</span>
        </div>
        <div className="pf-flex pf-items-center pf-gap-3">
          <div className="pf-w-6 pf-h-6 pf-rounded-full pf-border-2 pf-border-primary-500 pf-flex pf-items-center pf-justify-center">
            <div className="pf-w-2 pf-h-2 pf-rounded-full pf-bg-primary-500 animate-pulse"></div>
          </div>
          <span className="pf-text-sm pf-text-gray-900">Submitting to network...</span>
        </div>
        <div className="pf-flex pf-items-center pf-gap-3">
          <div className="pf-w-6 pf-h-6 pf-rounded-full pf-border-2 pf-border-gray-300"></div>
          <span className="pf-text-sm pf-text-gray-400">Awaiting confirmation</span>
        </div>
      </div>
    </div>
  );
}
