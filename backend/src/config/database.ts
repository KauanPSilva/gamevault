import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../generated/prisma/client.js';
import { env } from './env.js';

if (env.NODE_ENV === 'test') {
  const databaseUrl = new URL(env.DATABASE_URL);

  const isTestDatabase =
    databaseUrl.pathname === '/gamevault_test' &&
    databaseUrl.username === 'gamevault_test' &&
    databaseUrl.port === '5433' &&
    ['localhost', '127.0.0.1'].includes(
      databaseUrl.hostname,
    );

  if (!isTestDatabase) {
    throw new Error(
      'Unsafe database configuration: tests must use the isolated GameVault test database.',
    );
  }
}

const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
});

export const prisma = new PrismaClient({
  adapter,
});