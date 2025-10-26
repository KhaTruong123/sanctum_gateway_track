import { FastifyInstance } from 'fastify';
import { TransactionService } from '../services/transaction.service.js';

export async function monitorRoutes(fastify: FastifyInstance) {
  const transactionService = fastify.transactionService as TransactionService;

  /**
   * WebSocket: /monitor?signature={sig}
   * Stream real-time transaction status updates
   */
  fastify.get('/monitor', { websocket: true }, (socket, request) => {
    const signature = (request.query as any).signature;

    if (!signature) {
      socket.send(JSON.stringify({ error: 'Missing signature parameter' }));
      socket.close();
      return;
    }

    fastify.log.info(`WebSocket connected for transaction: ${signature}`);

    // Send initial status
    const transaction = transactionService.getTransaction(signature);
    if (transaction) {
      socket.send(JSON.stringify({
        signature: transaction.signature,
        status: transaction.status,
        confirmations: transaction.confirmations,
        timestamp: Date.now(),
      }));
    }

    // Poll for updates every 500ms
    const intervalId = setInterval(() => {
      const tx = transactionService.getTransaction(signature);

      if (!tx) {
        socket.send(JSON.stringify({
          error: 'Transaction not found',
          timestamp: Date.now(),
        }));
        clearInterval(intervalId);
        socket.close();
        return;
      }

      // Send status update
      const update: any = {
        signature: tx.signature,
        status: tx.status,
        confirmations: tx.confirmations,
        timestamp: Date.now(),
      };

      if (tx.status === 'confirmed') {
        update.gatewayPath = tx.gateway_path;
        update.jitoTipRefunded = tx.jito_tip_refunded;
        update.costSavings = tx.cost_savings;
        update.confirmedAt = tx.confirmed_at;
      }

      if (tx.status === 'failed') {
        update.error = tx.error_message;
      }

      socket.send(JSON.stringify(update));

      // Close connection if transaction is final
      if (tx.status === 'confirmed' || tx.status === 'failed') {
        fastify.log.info(`Transaction ${signature} final status: ${tx.status}`);
        clearInterval(intervalId);
        setTimeout(() => socket.close(), 1000); // Close after 1s
      }
    }, 500);

    // Cleanup on disconnect
    socket.on('close', () => {
      clearInterval(intervalId);
      fastify.log.info(`WebSocket closed for transaction: ${signature}`);
    });

    // Timeout after 30 seconds
    setTimeout(() => {
      const tx = transactionService.getTransaction(signature);
      if (tx && tx.status !== 'confirmed' && tx.status !== 'failed') {
        socket.send(JSON.stringify({
          error: 'Transaction monitoring timeout',
          timestamp: Date.now(),
        }));
      }
      clearInterval(intervalId);
      socket.close();
    }, 30000);
  });
}
