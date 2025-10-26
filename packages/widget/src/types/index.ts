import { PublicKey, Transaction } from '@solana/web3.js';

/**
 * Widget Configuration
 */
export interface PayFlowConfig {
  merchantId: string;
  apiUrl?: string;
  network?: 'mainnet-beta' | 'devnet' | 'testnet';
  onSuccess?: (signature: string) => void;
  onError?: (error: Error) => void;
  onClose?: () => void;
  theme?: PayFlowTheme;
}

/**
 * Theme Customization
 */
export interface PayFlowTheme {
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  fontFamily?: string;
  borderRadius?: string;
  width?: string;
}

/**
 * Merchant Information
 */
export interface Merchant {
  merchantId: string;
  name: string;
  settlementWallet: string;
  supportedTokens: TokenType[];
  webhookUrl?: string;
  createdAt?: number;
}

/**
 * Supported Token Types
 */
export type TokenType = 'USDC' | 'USDT';

/**
 * Token Configuration
 */
export interface TokenConfig {
  type: TokenType;
  mint: string;
  decimals: number;
  symbol: string;
  name: string;
  logo: string;
  color: string;
}

/**
 * Payment Form Data
 */
export interface PaymentFormData {
  amount: number;
  token: TokenType;
  merchantId: string;
  settlementWallet: string;
}

/**
 * Transaction Preparation Request
 */
export interface PrepareTransactionRequest {
  merchantId: string;
  amount: number;
  tokenMint: string;
  customerWallet: string;
  config?: {
    useDualSubmission?: boolean;
    jitoTipLamports?: number;
  };
}

/**
 * Transaction Preparation Response
 */
export interface PrepareTransactionResponse {
  transaction: string; // base64 encoded
  blockhash: string;
  estimatedCost: {
    computeUnits: number;
    priorityFee: number;
    jitoTip?: number;
  };
}

/**
 * Transaction Submission Request
 */
export interface SendTransactionRequest {
  signedTransaction: string; // base64 encoded
  merchantId: string;
}

/**
 * Transaction Submission Response
 */
export interface SendTransactionResponse {
  signature: string;
  status: TransactionStatus;
  gatewayPath?: 'dual_submission' | 'rpc' | 'jito';
  monitorUrl?: string;
}

/**
 * Transaction Status
 */
export type TransactionStatus = 'processing' | 'confirmed' | 'failed';

/**
 * Transaction Details
 */
export interface TransactionDetails {
  signature: string;
  status: TransactionStatus;
  confirmations: number;
  gatewayPath?: 'rpc' | 'jito' | 'dual_submission';
  jitoTipRefunded?: boolean;
  costSavings?: number;
  confirmedAt?: number;
  error?: string;
}

/**
 * WebSocket Message
 */
export interface WebSocketMessage {
  signature: string;
  status: TransactionStatus;
  confirmations: number;
  timestamp: number;
  gatewayPath?: 'rpc' | 'jito';
  jitoTipRefunded?: boolean;
  error?: string;
}

/**
 * Widget State
 */
export type WidgetState =
  | 'connect'
  | 'payment'
  | 'review'
  | 'processing'
  | 'success'
  | 'error';

/**
 * Widget Context
 */
export interface WidgetContext {
  state: WidgetState;
  setState: (state: WidgetState) => void;
  config: PayFlowConfig;
  merchant: Merchant | null;
  setMerchant: (merchant: Merchant) => void;
  paymentData: PaymentFormData | null;
  setPaymentData: (data: PaymentFormData) => void;
  transaction: TransactionDetails | null;
  setTransaction: (tx: TransactionDetails) => void;
  error: Error | null;
  setError: (error: Error | null) => void;
  reset: () => void;
}

/**
 * Error Types
 */
export class PayFlowError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = 'PayFlowError';
    this.code = code;
  }
}

export const ErrorCodes = {
  WALLET_NOT_CONNECTED: 'WALLET_NOT_CONNECTED',
  WALLET_CONNECTION_FAILED: 'WALLET_CONNECTION_FAILED',
  INSUFFICIENT_BALANCE: 'INSUFFICIENT_BALANCE',
  TRANSACTION_REJECTED: 'TRANSACTION_REJECTED',
  TRANSACTION_FAILED: 'TRANSACTION_FAILED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  INVALID_MERCHANT: 'INVALID_MERCHANT',
  INVALID_AMOUNT: 'INVALID_AMOUNT',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const;

/**
 * Wallet Adapter Types
 */
export interface WalletContextState {
  wallet: string | null;
  publicKey: PublicKey | null;
  connected: boolean;
  connecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  signTransaction: (transaction: Transaction) => Promise<Transaction>;
}

/**
 * Token Mint Addresses (mainnet-beta)
 */
export const TOKEN_MINTS: Record<TokenType, string> = {
  USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  USDT: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
};

/**
 * Token Configurations
 */
export const TOKENS: Record<TokenType, TokenConfig> = {
  USDC: {
    type: 'USDC',
    mint: TOKEN_MINTS.USDC,
    decimals: 6,
    symbol: 'USDC',
    name: 'USD Coin',
    logo: '/tokens/usdc.png',
    color: '#2775CA',
  },
  USDT: {
    type: 'USDT',
    mint: TOKEN_MINTS.USDT,
    decimals: 6,
    symbol: 'USDT',
    name: 'Tether USD',
    logo: '/tokens/usdt.png',
    color: '#26A17B',
  },
};
