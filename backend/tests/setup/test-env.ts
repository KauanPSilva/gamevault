process.env.NODE_ENV = 'test';

process.env.DATABASE_URL =
  'postgresql://gamevault_test:gamevault_test@127.0.0.1:5433/gamevault_test';

process.env.JWT_SECRET = 'a'.repeat(64);

process.env.JWT_EXPIRES_IN_SECONDS = '3600';

process.env.FRONTEND_URL = 'http://localhost:5173';

process.env.JUNTOS_SE_FAZ_API_TOKEN = 'gamevault-test-token';

process.env.JUNTOS_SE_FAZ_BASE_URL =
  'http://127.0.0.1:1';

process.env.JUNTOS_SE_FAZ_TIMEOUT_MS = '1000';