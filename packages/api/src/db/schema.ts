import Database from 'better-sqlite3';

export function initializeDatabase(dbPath: string): Database.Database {
  const db = new Database(dbPath);

  // Enable WAL mode for better concurrency
  db.pragma('journal_mode = WAL');

  // Create merchants table
  db.exec(`
    CREATE TABLE IF NOT EXISTS merchants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      settlement_wallet TEXT NOT NULL,
      api_key TEXT NOT NULL UNIQUE,
      webhook_url TEXT,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER DEFAULT (strftime('%s', 'now'))
    );
  `);

  // Create transactions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      signature TEXT PRIMARY KEY,
      merchant_id TEXT NOT NULL,
      customer_wallet TEXT NOT NULL,
      amount INTEGER NOT NULL,
      token_mint TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      gateway_path TEXT,
      jito_tip_lamports INTEGER,
      jito_tip_refunded BOOLEAN DEFAULT 0,
      cost_savings REAL DEFAULT 0,
      confirmations INTEGER DEFAULT 0,
      error_message TEXT,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      confirmed_at INTEGER,
      FOREIGN KEY (merchant_id) REFERENCES merchants(id)
    );
  `);

  // Create indexes for better query performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_transactions_merchant
    ON transactions(merchant_id);

    CREATE INDEX IF NOT EXISTS idx_transactions_status
    ON transactions(status);

    CREATE INDEX IF NOT EXISTS idx_transactions_created
    ON transactions(created_at DESC);
  `);

  // Insert seed merchant for development
  if (process.env.NODE_ENV === 'development') {
    const seedMerchant = db.prepare(`
      INSERT OR IGNORE INTO merchants (id, name, settlement_wallet, api_key)
      VALUES (?, ?, ?, ?)
    `);

    seedMerchant.run(
      'merchant_dev_123',
      'Dev Coffee Shop',
      '8zXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX', // Placeholder
      'dev_api_key_12345'
    );
  }

  return db;
}

export interface Merchant {
  id: string;
  name: string;
  settlement_wallet: string;
  api_key: string;
  webhook_url?: string;
  created_at: number;
  updated_at: number;
}

export interface Transaction {
  signature: string;
  merchant_id: string;
  customer_wallet: string;
  amount: number;
  token_mint: string;
  status: 'pending' | 'processing' | 'confirmed' | 'failed';
  gateway_path?: 'rpc' | 'jito' | 'dual';
  jito_tip_lamports?: number;
  jito_tip_refunded: boolean;
  cost_savings: number;
  confirmations: number;
  error_message?: string;
  created_at: number;
  confirmed_at?: number;
}
