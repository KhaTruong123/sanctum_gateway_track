import Database from 'better-sqlite3';
import { Transaction as DbTransaction } from '../db/schema.js';

export class TransactionService {
  private db: Database.Database;

  constructor(db: Database.Database) {
    this.db = db;
  }

  /**
   * Create a new transaction record
   */
  createTransaction(data: {
    signature: string;
    merchant_id: string;
    customer_wallet: string;
    amount: number;
    token_mint: string;
    jito_tip_lamports?: number;
  }): DbTransaction {
    const stmt = this.db.prepare(`
      INSERT INTO transactions (
        signature, merchant_id, customer_wallet, amount, token_mint,
        status, jito_tip_lamports
      )
      VALUES (?, ?, ?, ?, ?, 'processing', ?)
    `);

    stmt.run(
      data.signature,
      data.merchant_id,
      data.customer_wallet,
      data.amount,
      data.token_mint,
      data.jito_tip_lamports || 0
    );

    return this.getTransaction(data.signature)!;
  }

  /**
   * Get transaction by signature
   */
  getTransaction(signature: string): DbTransaction | null {
    const stmt = this.db.prepare(`
      SELECT * FROM transactions WHERE signature = ?
    `);

    return stmt.get(signature) as DbTransaction | null;
  }

  /**
   * Update transaction status
   */
  updateTransactionStatus(
    signature: string,
    status: DbTransaction['status'],
    data?: {
      gateway_path?: string;
      jito_tip_refunded?: boolean;
      cost_savings?: number;
      confirmations?: number;
      error_message?: string;
    }
  ): void {
    const updates: string[] = ['status = ?'];
    const values: any[] = [status];

    if (data?.gateway_path) {
      updates.push('gateway_path = ?');
      values.push(data.gateway_path);
    }

    if (data?.jito_tip_refunded !== undefined) {
      updates.push('jito_tip_refunded = ?');
      values.push(data.jito_tip_refunded ? 1 : 0);
    }

    if (data?.cost_savings !== undefined) {
      updates.push('cost_savings = ?');
      values.push(data.cost_savings);
    }

    if (data?.confirmations !== undefined) {
      updates.push('confirmations = ?');
      values.push(data.confirmations);
    }

    if (data?.error_message) {
      updates.push('error_message = ?');
      values.push(data.error_message);
    }

    if (status === 'confirmed') {
      updates.push('confirmed_at = ?');
      values.push(Math.floor(Date.now() / 1000));
    }

    values.push(signature);

    const stmt = this.db.prepare(`
      UPDATE transactions
      SET ${updates.join(', ')}
      WHERE signature = ?
    `);

    stmt.run(...values);
  }

  /**
   * Get merchant transactions
   */
  getMerchantTransactions(
    merchantId: string,
    options?: {
      status?: DbTransaction['status'];
      limit?: number;
      offset?: number;
    }
  ): DbTransaction[] {
    let query = 'SELECT * FROM transactions WHERE merchant_id = ?';
    const params: any[] = [merchantId];

    if (options?.status) {
      query += ' AND status = ?';
      params.push(options.status);
    }

    query += ' ORDER BY created_at DESC';

    if (options?.limit) {
      query += ' LIMIT ?';
      params.push(options.limit);
    }

    if (options?.offset) {
      query += ' OFFSET ?';
      params.push(options.offset);
    }

    const stmt = this.db.prepare(query);
    return stmt.all(...params) as DbTransaction[];
  }

  /**
   * Get transaction statistics
   */
  getTransactionStats(merchantId: string): {
    total: number;
    confirmed: number;
    pending: number;
    failed: number;
    successRate: number;
    totalVolume: number;
    totalSavings: number;
  } {
    const stmt = this.db.prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
        SUM(CASE WHEN status = 'pending' OR status = 'processing' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed,
        SUM(CASE WHEN status = 'confirmed' THEN amount ELSE 0 END) as totalVolume,
        SUM(cost_savings) as totalSavings
      FROM transactions
      WHERE merchant_id = ?
    `);

    const stats = stmt.get(merchantId) as any;

    return {
      total: stats.total || 0,
      confirmed: stats.confirmed || 0,
      pending: stats.pending || 0,
      failed: stats.failed || 0,
      successRate: stats.total > 0 ? (stats.confirmed / stats.total) * 100 : 0,
      totalVolume: stats.totalVolume || 0,
      totalSavings: stats.totalSavings || 0,
    };
  }

  /**
   * Clean up old transactions (for maintenance)
   */
  deleteOldTransactions(daysOld: number): number {
    const cutoffTime = Math.floor(Date.now() / 1000) - (daysOld * 24 * 60 * 60);

    const stmt = this.db.prepare(`
      DELETE FROM transactions
      WHERE created_at < ? AND status IN ('confirmed', 'failed')
    `);

    const result = stmt.run(cutoffTime);
    return result.changes;
  }
}
