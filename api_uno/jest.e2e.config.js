/**
 * Configuração do Jest para Testes End-to-End (E2E)
 * 
 * Esta configuração é específica para testes E2E que fazem requisições HTTP
 * reais para a API usando fetch.
 */

const baseConfig = require('./jest.config');

module.exports = {
  ...baseConfig,
  
  // Nome específico para testes E2E
  displayName: 'E2E Tests',
  
  // Padrão de arquivos de teste E2E
  testMatch: [
    '<rootDir>/src/__tests__/e2e/**/*.e2e.test.ts'
  ],
  
  // Remover o testPathIgnorePatterns para permitir testes E2E
  testPathIgnorePatterns: ['/node_modules/'],
  
  // Timeout maior para testes E2E (requisições HTTP podem ser lentas)
  testTimeout: 30000,
  
  // Setup específico para testes E2E (removido para evitar execução como teste)
  
  // Configurações de ambiente para E2E
  testEnvironment: 'node',
  
  // Variáveis de ambiente específicas para E2E
  setupFiles: [
    '<rootDir>/src/__tests__/e2e/jest.env.js'
  ],
  
  // Cobertura desabilitada para testes E2E (foca na funcionalidade, não cobertura)
  collectCoverage: false,
  
  // Executar testes E2E em sequência (não paralelo) para evitar conflitos
  maxWorkers: 1,
  
  // Configuração específica para fetch (Node.js 18+)
  globals: {
    fetch: global.fetch
  },
  
  // Transformações específicas para E2E
  transform: {
    '^.+\\.ts$': 'ts-jest'
  },
  
  // Extensões de arquivo
  moduleFileExtensions: ['ts', 'js', 'json'],
  
  // Resolver módulos
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  
  // Configurações adicionais para testes E2E
  verbose: true,
  
  // Reporters específicos para E2E
  reporters: [
    'default',
    ['jest-junit', {
      outputDirectory: 'test-results/e2e',
      outputName: 'e2e-results.xml',
      suiteName: 'E2E Tests'
    }]
  ],
  
  // Configuração de retry removida (não suportada nesta versão do Jest)
  
  // Limpar mocks entre testes
  clearMocks: true,
  restoreMocks: true,
  
  // Configurações de cache específicas
  cacheDirectory: '<rootDir>/.jest-cache-e2e'
};
