import React from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

interface WalletConnectProps {
  onConnected: () => void;
}

/**
 * Wallet connection screen
 * Shows available wallets and connection button
 */
export function WalletConnect({ onConnected }: WalletConnectProps) {
  const { connected } = useWallet();

  // Auto-advance to next screen when connected
  React.useEffect(() => {
    if (connected) {
      onConnected();
    }
  }, [connected, onConnected]);

  return (
    <div className="pf-flex pf-flex-col pf-items-center pf-gap-6 pf-p-8">
      {/* Header */}
      <div className="pf-text-center">
        <h2 className="pf-h2 pf-mb-2">Connect Wallet</h2>
        <p className="pf-body pf-text-gray-500">
          Choose your wallet to continue with payment
        </p>
      </div>

      {/* Wallet Icon */}
      <div className="pf-w-20 pf-h-20 pf-rounded-full pf-bg-primary-50 pf-flex pf-items-center pf-justify-center">
        <svg
          className="pf-w-10 pf-h-10 pf-text-primary-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
          />
        </svg>
      </div>

      {/* Wallet Connect Button */}
      <div className="pf-w-full pf-max-w-sm">
        <WalletMultiButton className="!pf-w-full !pf-bg-primary-500 !pf-text-white !pf-rounded-lg !pf-py-4 !pf-px-6 !pf-font-semibold hover:!pf-bg-primary-600 !pf-transition-all !pf-duration-150" />
      </div>

      {/* Supported Wallets */}
      <div className="pf-text-center pf-mt-4">
        <p className="pf-caption pf-text-gray-400 pf-mb-3">Supported wallets</p>
        <div className="pf-flex pf-gap-4 pf-justify-center pf-items-center">
          <div className="pf-flex pf-items-center pf-gap-2">
            <div className="pf-w-8 pf-h-8 pf-rounded pf-bg-gray-100 pf-flex pf-items-center pf-justify-center">
              <span className="pf-text-xs pf-font-semibold">P</span>
            </div>
            <span className="pf-text-sm pf-text-gray-600">Phantom</span>
          </div>
          <div className="pf-flex pf-items-center pf-gap-2">
            <div className="pf-w-8 pf-h-8 pf-rounded pf-bg-gray-100 pf-flex pf-items-center pf-justify-center">
              <span className="pf-text-xs pf-font-semibold">B</span>
            </div>
            <span className="pf-text-sm pf-text-gray-600">Backpack</span>
          </div>
          <div className="pf-flex pf-items-center pf-gap-2">
            <div className="pf-w-8 pf-h-8 pf-rounded pf-bg-gray-100 pf-flex pf-items-center pf-justify-center">
              <span className="pf-text-xs pf-font-semibold">S</span>
            </div>
            <span className="pf-text-sm pf-text-gray-600">Solflare</span>
          </div>
        </div>
      </div>

      {/* Security Badge */}
      <div className="pf-flex pf-items-center pf-gap-2 pf-mt-2 pf-text-gray-400">
        <svg className="pf-w-4 pf-h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
            clipRule="evenodd"
          />
        </svg>
        <span className="pf-caption">Powered by Sanctum Gateway</span>
      </div>
    </div>
  );
}
