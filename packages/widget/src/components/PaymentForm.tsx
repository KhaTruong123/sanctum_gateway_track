import React, { useState } from 'react';
import type { PaymentFormData, Merchant, TokenType } from '@/types';
import { TOKENS } from '@/types';
import { useWalletAdapter } from '@/hooks/useWalletAdapter';

interface PaymentFormProps {
  merchant: Merchant;
  onSubmit: (data: PaymentFormData) => void;
  onBack: () => void;
}

/**
 * Payment form screen
 * Shows amount input, token selection, and merchant details
 */
export function PaymentForm({ merchant, onSubmit, onBack }: PaymentFormProps) {
  const { publicKey } = useWalletAdapter();
  const [amount, setAmount] = useState<string>('');
  const [token, setToken] = useState<TokenType>('USDC');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    onSubmit({
      amount: numericAmount,
      token,
      merchantId: merchant.merchantId,
      settlementWallet: merchant.settlementWallet,
    });
  };

  return (
    <div className="pf-flex pf-flex-col pf-gap-6 pf-p-6">
      {/* Header */}
      <div>
        <button
          onClick={onBack}
          className="pf-flex pf-items-center pf-gap-2 pf-text-gray-500 hover:pf-text-gray-700 pf-mb-4 pf-transition-colors"
        >
          <svg className="pf-w-5 pf-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="pf-text-sm">Back</span>
        </button>
        <h2 className="pf-h2">Payment Details</h2>
        <p className="pf-body pf-text-gray-500 pf-mt-2">
          Enter payment amount to {merchant.name}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="pf-flex pf-flex-col pf-gap-6">
        {/* Amount Input */}
        <div>
          <label htmlFor="amount" className="pf-label pf-block pf-mb-2">
            Amount
          </label>
          <div className="pf-relative">
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              required
              className="pf-w-full pf-px-4 pf-py-3 pf-text-2xl pf-font-semibold pf-rounded-lg pf-border-2 pf-border-gray-300 focus:pf-border-primary-500 focus:pf-outline-none pf-transition-colors"
            />
            <div className="pf-absolute pf-right-4 pf-top-1/2 pf--translate-y-1/2 pf-text-gray-400 pf-text-lg">
              USD
            </div>
          </div>
        </div>

        {/* Token Selection */}
        <div>
          <label htmlFor="token" className="pf-label pf-block pf-mb-2">
            Token
          </label>
          <div className="pf-relative">
            <select
              id="token"
              value={token}
              onChange={(e) => setToken(e.target.value as TokenType)}
              className="pf-w-full pf-px-4 pf-py-3 pf-rounded-lg pf-border-2 pf-border-gray-300 focus:pf-border-primary-500 focus:pf-outline-none pf-transition-colors pf-appearance-none pf-bg-white"
            >
              {Object.values(TOKENS).map((t) => (
                <option key={t.type} value={t.type}>
                  {t.name} ({t.symbol})
                </option>
              ))}
            </select>
            <div className="pf-absolute pf-right-4 pf-top-1/2 pf--translate-y-1/2 pf-pointer-events-none">
              <svg className="pf-w-5 pf-h-5 pf-text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Merchant Info */}
        <div className="pf-bg-gray-50 pf-rounded-lg pf-p-4">
          <h3 className="pf-text-sm pf-font-medium pf-text-gray-700 pf-mb-3">Recipient</h3>
          <div className="pf-flex pf-items-start pf-gap-3">
            <div className="pf-w-10 pf-h-10 pf-rounded-full pf-bg-primary-100 pf-flex pf-items-center pf-justify-center pf-flex-shrink-0">
              <span className="pf-text-primary-600 pf-font-semibold">
                {merchant.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="pf-flex-1">
              <p className="pf-font-medium pf-text-gray-900">{merchant.name}</p>
              <p className="pf-mono pf-text-xs pf-text-gray-500 pf-mt-1">
                {merchant.settlementWallet.slice(0, 4)}...{merchant.settlementWallet.slice(-4)}
              </p>
            </div>
          </div>
        </div>

        {/* Connected Wallet */}
        {publicKey && (
          <div className="pf-bg-gray-50 pf-rounded-lg pf-p-4">
            <h3 className="pf-text-sm pf-font-medium pf-text-gray-700 pf-mb-2">Your Wallet</h3>
            <p className="pf-mono pf-text-sm pf-text-gray-600">
              {publicKey.toBase58().slice(0, 4)}...{publicKey.toBase58().slice(-4)}
            </p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="pf-w-full pf-bg-primary-500 pf-text-white pf-py-4 pf-px-6 pf-rounded-lg pf-font-semibold hover:pf-bg-primary-600 pf-transition-all pf-duration-150 hover:pf--translate-y-0.5 active:pf-translate-y-0"
        >
          Continue to Review
        </button>
      </form>
    </div>
  );
}
