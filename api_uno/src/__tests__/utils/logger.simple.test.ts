/**
 * Testes simplificados para o Logger
 * Foca nas funcionalidades principais sem mocks complexos
 */

describe('Logger Utility - Simplified Tests', () => {
  it('should import logger module without errors', () => {
    expect(() => {
      require('../../utils/logger');
    }).not.toThrow();
  });

  it('should export logger functions', () => {
    const loggerModule = require('../../utils/logger');
    
    expect(typeof loggerModule.logError).toBe('function');
    expect(typeof loggerModule.logWarn).toBe('function');
    expect(typeof loggerModule.logInfo).toBe('function');
    expect(typeof loggerModule.logHttp).toBe('function');
    expect(typeof loggerModule.logDebug).toBe('function');
    expect(typeof loggerModule.httpLogger).toBe('function');
  });

  it('should have logger instance available', () => {
    const loggerModule = require('../../utils/logger');
    expect(loggerModule.default).toBeDefined(); // logger é exportado como default
  });

  it('should export setupGlobalErrorHandling function', () => {
    const loggerModule = require('../../utils/logger');
    expect(typeof loggerModule.setupGlobalErrorHandling).toBe('function');
  });
});
