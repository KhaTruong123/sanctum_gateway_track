import { FastifyInstance } from 'fastify';
import { Transaction } from '@solana/web3.js';
import { GatewayService } from '../services/gateway.service.js';
import { TransactionService } from '../services/transaction.service.js';
import { GaianService } from '../services/gaian.service.js';

export async function gatewayRoutes(fastify: FastifyInstance) {
  const gatewayService = fastify.gatewayService as GatewayService;
  const transactionService = fastify.transactionService as TransactionService;
  const gaianService = (fastify as any).gaianService as GaianService;

  /**
   * POST /gateway/prepare
   * Prepare and optimize transaction before signing
   */
  fastify.post<{
    Body: {
      merchantId: string;
      amount: number;
      tokenMint: string;
      customerWallet: string;
      config?: {
        useDualSubmission?: boolean;
        jitoTipLamports?: number;
      };
    };
  }>('/gateway/prepare', {
    schema: {
      body: {
        type: 'object',
        required: ['merchantId', 'amount', 'tokenMint', 'customerWallet'],
        properties: {
          merchantId: { type: 'string' },
          amount: { type: 'number', minimum: 0 },
          tokenMint: { type: 'string' },
          customerWallet: { type: 'string' },
          config: {
            type: 'object',
            properties: {
              useDualSubmission: { type: 'boolean' },
              jitoTipLamports: { type: 'number' },
            },
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { merchantId, amount, tokenMint, customerWallet, config } = request.body;

      // Verify merchant exists
      const merchant = fastify.db.prepare('SELECT * FROM merchants WHERE id = ?')
        .get(merchantId);

      if (!merchant) {
        return reply.code(404).send({ error: 'Merchant not found' });
      }

      // Build SPL token transfer transaction
      const { PublicKey, Transaction } = await import('@solana/web3.js');
      const { createTransferInstruction, getAssociatedTokenAddress, TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, createAssociatedTokenAccountInstruction } = await import('@solana/spl-token');

      const fromWallet = new PublicKey(customerWallet);
      const merchantData = merchant as any;
      const toWallet = new PublicKey(merchantData.settlement_wallet);
      const mint = new PublicKey(tokenMint);

      // Get associated token accounts
      const fromTokenAccount = await getAssociatedTokenAddress(
        mint,
        fromWallet,
        false,
        TOKEN_PROGRAM_ID,
        ASSOCIATED_TOKEN_PROGRAM_ID
      );

      const toTokenAccount = await getAssociatedTokenAddress(
        mint,
        toWallet,
        false,
        TOKEN_PROGRAM_ID,
        ASSOCIATED_TOKEN_PROGRAM_ID
      );

      const tx = new Transaction();

      // Check if recipient token account exists
      const toAccountInfo = await fastify.connection.getAccountInfo(toTokenAccount);

      // If recipient account doesn't exist, create it
      if (!toAccountInfo) {
        tx.add(
          createAssociatedTokenAccountInstruction(
            fromWallet,
            toTokenAccount,
            toWallet,
            mint,
            TOKEN_PROGRAM_ID,
            ASSOCIATED_TOKEN_PROGRAM_ID
          )
        );
      }

      // Add transfer instruction (amount in lamports = amount * 10^6 for USDC/USDT)
      const amountLamports = Math.floor(amount * 1000000);

      tx.add(
        createTransferInstruction(
          fromTokenAccount,
          toTokenAccount,
          fromWallet,
          amountLamports,
          [],
          TOKEN_PROGRAM_ID
        )
      );

      // Get recent blockhash
      const { blockhash } = await fastify.connection.getLatestBlockhash('confirmed');
      tx.recentBlockhash = blockhash;
      tx.feePayer = fromWallet;

      // Optimize transaction via Gateway
      const optimized = await gatewayService.optimizeTransaction(tx, {
        useDualSubmission: config?.useDualSubmission ?? true,
        jitoTipLamports: config?.jitoTipLamports ?? 10000,
        dynamicComputeUnits: true,
        priorityLevel: 'high',
      });

      return reply.send({
        transaction: optimized.transaction,
        blockhash,
        estimatedCost: optimized.estimatedCost,
      });
    } catch (error: any) {
      fastify.log.error('Error preparing transaction:', error);
      return reply.code(500).send({
        error: 'Failed to prepare transaction',
        message: error.message,
      });
    }
  });

  /**
   * POST /gateway/send
   * Send signed transaction via Sanctum Gateway
   */
  fastify.post<{
    Body: {
      signedTransaction: string; // base64 signed transaction
      merchantId: string;
      amount: number;
      tokenMint: string;
      customerWallet: string;
      gaianOrderId?: string; // Optional Gaian order ID from QR scan
    };
  }>('/gateway/send', {
    schema: {
      body: {
        type: 'object',
        required: ['signedTransaction', 'merchantId', 'amount', 'tokenMint', 'customerWallet'],
        properties: {
          signedTransaction: { type: 'string' },
          merchantId: { type: 'string' },
          amount: { type: 'number', minimum: 0 },
          tokenMint: { type: 'string' },
          customerWallet: { type: 'string' },
          gaianOrderId: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { signedTransaction, merchantId, amount, tokenMint, customerWallet, gaianOrderId } = request.body;

      // Deserialize signed transaction
      const txBuffer = Buffer.from(signedTransaction, 'base64');
      const tx = Transaction.from(txBuffer);

      // Verify transaction is signed
      if (!tx.signature) {
        return reply.code(400).send({ error: 'Transaction not signed' });
      }

      // Send via Gateway
      const result = await gatewayService.sendTransaction(tx, {
        skipPreflight: false,
        maxRetries: 2,
      });

      // Create transaction record
      transactionService.createTransaction({
        signature: result.signature,
        merchant_id: merchantId,
        customer_wallet: customerWallet,
        amount,
        token_mint: tokenMint,
        jito_tip_lamports: 10000,
      });

      // Start monitoring transaction in background (don't await)
      monitorTransaction(result.signature, merchantId, gaianOrderId);

      return reply.send({
        signature: result.signature,
        status: 'processing',
        gatewayPath: result.gatewayPath,
        monitorUrl: `ws://${request.headers.host}/monitor?signature=${result.signature}`,
      });
    } catch (error: any) {
      fastify.log.error('Error sending transaction:', error);
      return reply.code(500).send({
        error: 'Failed to send transaction',
        message: error.message,
      });
    }
  });

  /**
   * Monitor transaction confirmation and verify with Gaian
   * Runs in background
   */
  async function monitorTransaction(signature: string, _merchantId: string, gaianOrderId?: string) {
    try {
      // Wait for confirmation
      await gatewayService.confirmTransaction(signature);

      // Get transaction details
      const txDetails = await gatewayService.getTransactionDetails(signature);

      if (!txDetails) {
        throw new Error('Transaction not found on chain');
      }

      // Determine gateway path (RPC vs Jito)
      // This is a placeholder - actual logic depends on Gateway API
      const gatewayPath = 'rpc'; // or 'jito' based on actual implementation
      const jitoTipRefunded = gatewayPath === 'rpc';
      const jitoTipLamports = 10000;
      const costSavings = jitoTipRefunded ? jitoTipLamports / 1000000000 : 0; // Convert lamports to SOL

      // Update transaction status
      transactionService.updateTransactionStatus(signature, 'confirmed', {
        gateway_path: gatewayPath,
        jito_tip_refunded: jitoTipRefunded,
        cost_savings: costSavings,
        confirmations: 32,
      });

      // If Gaian order ID provided, verify with Gaian
      if (gaianOrderId) {
        fastify.log.info(`Verifying Gaian order: ${gaianOrderId} with tx: ${signature}`);

        const verified = await gaianService.verifyOrderWithRetry(gaianOrderId, signature);

        if (verified) {
          fastify.log.info(`Gaian order verified successfully: ${gaianOrderId}`);
        } else {
          fastify.log.error(`Gaian order verification failed: ${gaianOrderId}`);
          // Transaction still confirmed on-chain, but Gaian verification failed
          // Merchant may need to manually verify
        }
      }

      fastify.log.info(`Transaction confirmed: ${signature}`);
    } catch (error: any) {
      fastify.log.error(`Transaction monitoring failed for ${signature}:`, error);

      // Update transaction as failed
      transactionService.updateTransactionStatus(signature, 'failed', {
        error_message: error.message,
      });
    }
  }

  /**
   * GET /transactions/:signature
   * Get transaction status
   */
  fastify.get<{
    Params: { signature: string };
  }>('/transactions/:signature', async (request, reply) => {
    const { signature } = request.params;

    const transaction = transactionService.getTransaction(signature);

    if (!transaction) {
      return reply.code(404).send({ error: 'Transaction not found' });
    }

    return reply.send(transaction);
  });
}
