/**
 * Configurações de ambiente para testes E2E
 * Define variáveis de ambiente específicas para testes End-to-End
 */

// Configurar fetch global para Node.js (se necessário)
if (!global.fetch) {
  global.fetch = require('node-fetch');
}

// Configurações de ambiente para testes E2E
process.env.NODE_ENV = 'test';
process.env.TEST_BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key';

// Configurações de timeout
process.env.TEST_TIMEOUT = '30000';
process.env.TEST_RETRY_ATTEMPTS = '3';
process.env.TEST_RETRY_DELAY = '1000';

// Configurações de banco de dados para testes (se necessário)
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://postgres:password123@localhost:5432/uno_game_test';

// Desabilitar logs durante testes para output mais limpo
process.env.LOG_LEVEL = 'error';

// Configurar timezone
process.env.TZ = 'UTC';

console.log('🔧 Configurações E2E carregadas:');
console.log(`   - Base URL: ${process.env.TEST_BASE_URL}`);
console.log(`   - Timeout: ${process.env.TEST_TIMEOUT}ms`);
console.log(`   - Database: ${process.env.DATABASE_URL ? 'Configurado' : 'Não configurado'}`);
console.log(`   - Environment: ${process.env.NODE_ENV}`);
