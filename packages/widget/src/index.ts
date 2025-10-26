/**
 * PayFlow Widget - Main Entry Point
 * Embeddable checkout widget for Solana stablecoin payments
 */

export { PayFlowWidget, PayFlowWidget as default } from './PayFlowWidget';
export type { PayFlowWidgetProps } from './PayFlowWidget';
export type {
  PayFlowConfig,
  PayFlowTheme,
  Merchant,
  TokenType,
  TokenConfig,
  PaymentFormData,
  TransactionDetails,
  TransactionStatus,
  WidgetState,
} from './types';
export { TOKENS, TOKEN_MINTS, ErrorCodes, PayFlowError } from './types';
