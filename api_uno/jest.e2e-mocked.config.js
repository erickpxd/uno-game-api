/**
 * Configuração do Jest para Testes E2E Mockados
 *
 * Esta configuração executa testes E2E usando mocks em vez de
 * dependências externas reais (banco de dados, servidor HTTP)
 */

const baseConfig = require("./jest.config");

module.exports = {
  ...baseConfig,

  // Nome específico para testes E2E mockados
  displayName: "Mocked E2E Tests",

  // Padrão de arquivos de teste E2E mockados
  testMatch: [
    "<rootDir>/src/__tests__/e2e/*-mocked.e2e.test.ts",
    "<rootDir>/src/__tests__/e2e/mocked-*.e2e.test.ts",
  ],

  // Override testPathIgnorePatterns to allow E2E tests
  testPathIgnorePatterns: ["/node_modules/"],

  // Timeout menor para testes mockados (mais rápidos)
  testTimeout: 15000,

  // Ambiente de teste Node.js
  testEnvironment: "node",

  // Configurações de ambiente para testes
  setupFiles: ["<rootDir>/jest.setup.js"],

  // Setup files for mocked E2E
  setupFilesAfterEnv: ["<rootDir>/src/tests/setup.ts"],

  // Cobertura habilitada para testes mockados
  collectCoverage: true,
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/**/*.d.ts",
    "!src/server.ts",
    "!src/database/client.ts",
    "!src/**/index.ts",
    "!src/__tests__/**/*.ts",
    "!src/**/*.test.ts",
    "!src/**/*.spec.ts",
  ],

  // Executar em paralelo (mocks são mais rápidos)
  maxWorkers: "50%",

  // Transformações específicas
  transform: {
    "^.+\\.ts$": "ts-jest",
  },

  // Extensões de arquivo
  moduleFileExtensions: ["ts", "js", "json"],

  // Resolver módulos
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },

  // Configurações adicionais
  verbose: true,

  // Reporters para testes mockados
  reporters: [
    "default",
    [
      "jest-junit",
      {
        outputDirectory: "test-results/e2e-mocked",
        outputName: "e2e-mocked-results.xml",
        suiteName: "Mocked E2E Tests",
      },
    ],
  ],

  // Limpar mocks entre testes
  clearMocks: true,
  restoreMocks: true,

  // Cache específico
  cacheDirectory: "<rootDir>/.jest-cache-e2e-mocked",

  // Configurações de cobertura
  coverageDirectory: "coverage/e2e-mocked",
  coverageReporters: ["text", "lcov", "html"],

  // Thresholds de cobertura para E2E mockados
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 60,
      lines: 60,
      statements: 60,
    },
  },
};
