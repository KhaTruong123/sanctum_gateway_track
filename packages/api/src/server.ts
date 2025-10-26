import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import { Connection } from '@solana/web3.js';
import dotenv from 'dotenv-flow';
import { initializeDatabase } from './db/schema.js';
import { GatewayService } from './services/gateway.service.js';
import { TransactionService } from './services/transaction.service.js';
import { WebhookService } from './services/webhook.service.js';
import { gatewayRoutes } from './routes/gateway.routes.js';
import { monitorRoutes } from './routes/monitor.routes.js';
import { merchantsRoutes } from './routes/merchants.routes.js';

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'SOLANA_RPC_URL',
  'GATEWAY_API_KEY',
  'GATEWAY_BASE_URL',
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

// Initialize Fastify
const fastify = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info',
    transport: process.env.NODE_ENV === 'development' ? {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    } : undefined,
  },
});

// Register plugins
await fastify.register(cors, {
  origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(','),
  credentials: true,
});

await fastify.register(websocket);

// Initialize database
const db = initializeDatabase(process.env.DATABASE_PATH || ':memory:');
fastify.decorate('db', db);

// Initialize Solana connection
const connection = new Connection(
  process.env.SOLANA_RPC_URL!,
  'confirmed'
);

// Initialize services
const gatewayService = new GatewayService(
  {
    apiKey: process.env.GATEWAY_API_KEY!,
    baseUrl: process.env.GATEWAY_BASE_URL!,
    network: process.env.SOLANA_NETWORK || 'mainnet-beta',
  },
  connection
);

const transactionService = new TransactionService(db);

const webhookService = new WebhookService(
  process.env.GAIAN_WEBHOOK_URL || 'http://localhost:4000/webhooks/payflow',
  process.env.GAIAN_WEBHOOK_SECRET || 'dev_secret'
);

// Decorate fastify with services
fastify.decorate('gatewayService', gatewayService);
fastify.decorate('transactionService', transactionService);
fastify.decorate('webhookService', webhookService);
fastify.decorate('connection', connection);

// Health check route
fastify.get('/health', async () => {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    network: process.env.SOLANA_NETWORK,
    database: process.env.DATABASE_PATH,
  };
});

// Register routes
await fastify.register(gatewayRoutes);
await fastify.register(monitorRoutes);
await fastify.register(merchantsRoutes);

// Graceful shutdown
const gracefulShutdown = async () => {
  fastify.log.info('Received shutdown signal, closing server...');

  try {
    await fastify.close();
    db.close();
    fastify.log.info('Server closed successfully');
    process.exit(0);
  } catch (error: any) {
    fastify.log.error(`Error during shutdown: ${error.message}`);
    process.exit(1);
  }
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
const start = async () => {
  try {
    const host = process.env.API_HOST || '0.0.0.0';
    const port = parseInt(process.env.API_PORT || '3000', 10);

    await fastify.listen({ port, host });

    fastify.log.info(`
    🚀 PayFlow API Server running
    📍 URL: http://${host}:${port}
    🌐 Network: ${process.env.SOLANA_NETWORK}
    💾 Database: ${process.env.DATABASE_PATH}
    🔌 Gateway: ${process.env.GATEWAY_BASE_URL}
    `);
  } catch (error: any) {
    fastify.log.error(`Error starting server: ${error.message}`);
    process.exit(1);
  }
};

start();

// TypeScript declarations for decorated properties
declare module 'fastify' {
  interface FastifyInstance {
    db: import('better-sqlite3').Database;
    gatewayService: GatewayService;
    transactionService: TransactionService;
    webhookService: WebhookService;
    connection: Connection;
  }
}
