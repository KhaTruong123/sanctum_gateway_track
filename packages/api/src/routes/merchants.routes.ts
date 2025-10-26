import { FastifyInstance } from 'fastify';
import { TransactionService } from '../services/transaction.service.js';

export async function merchantsRoutes(fastify: FastifyInstance) {
  const transactionService = fastify.transactionService as TransactionService;

  /**
   * GET /merchants/:id
   * Get merchant details
   */
  fastify.get<{
    Params: { id: string };
  }>('/merchants/:id', async (request, reply) => {
    const { id } = request.params;

    const merchant = fastify.db.prepare('SELECT * FROM merchants WHERE id = ?')
      .get(id);

    if (!merchant) {
      return reply.code(404).send({ error: 'Merchant not found' });
    }

    // Don't expose API key in response
    const { api_key, ...merchantData } = merchant as any;

    return reply.send(merchantData);
  });

  /**
   * GET /merchants/:id/transactions
   * Get merchant transaction history
   */
  fastify.get<{
    Params: { id: string };
    Querystring: {
      status?: string;
      limit?: number;
      offset?: number;
    };
  }>('/merchants/:id/transactions', async (request, reply) => {
    const { id } = request.params;
    const { status, limit = 50, offset = 0 } = request.query;

    const transactions = transactionService.getMerchantTransactions(id, {
      status: status as any,
      limit: Math.min(limit, 100), // Max 100 per request
      offset,
    });

    return reply.send({
      transactions,
      pagination: {
        limit,
        offset,
        total: transactions.length,
      },
    });
  });

  /**
   * GET /merchants/:id/stats
   * Get merchant transaction statistics
   */
  fastify.get<{
    Params: { id: string };
  }>('/merchants/:id/stats', async (request, reply) => {
    const { id } = request.params;

    const stats = transactionService.getTransactionStats(id);

    return reply.send(stats);
  });
}
