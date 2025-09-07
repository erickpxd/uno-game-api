// Mock all dependencies before importing the logger
jest.mock('winston', () => ({
  createLogger: jest.fn(() => ({
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    http: jest.fn(),
    add: jest.fn(),
  })),
  format: {
    combine: jest.fn(() => ({})),
    timestamp: jest.fn(() => ({})),
    errors: jest.fn(() => ({})),
    json: jest.fn(() => ({})),
    printf: jest.fn(() => ({})),
    colorize: jest.fn(() => ({})),
  },
  transports: {
    Console: jest.fn(),
  },
  addColors: jest.fn(),
}));

jest.mock('winston-daily-rotate-file', () => {
  return jest.fn().mockImplementation(() => ({}));
});

jest.mock('fs', () => ({
  existsSync: jest.fn(() => true),
  mkdirSync: jest.fn(),
}));

jest.mock('path', () => ({
  join: jest.fn((...args) => args.join('/')),
}));

// Mock console methods
const originalConsoleError = console.error;

describe('Logger Utility', () => {
  let mockLogger: any;
  let winston: any;
  let DailyRotateFile: any;

  beforeAll(() => {
    winston = require('winston');
    DailyRotateFile = require('winston-daily-rotate-file');
  });

  beforeEach(() => {
    mockLogger = {
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
      http: jest.fn(),
      add: jest.fn(),
    };
    (winston.createLogger as jest.Mock).mockReturnValue(mockLogger);
    
    // Mock console.error
    console.error = jest.fn();
    
    // Clear all mocks
    jest.clearAllMocks();
    
    // Clear module cache
    jest.resetModules();
  });

  afterEach(() => {
    console.error = originalConsoleError;
    jest.clearAllMocks();
    jest.resetModules();
  });

  describe('Logger Module Loading', () => {
    it('should load without errors', () => {
      expect(() => {
        require('../../utils/logger');
      }).not.toThrow();
    });

    it('should call winston.addColors', () => {
      require('../../utils/logger');
      expect(winston.addColors).toHaveBeenCalled();
    });

    it('should create DailyRotateFile transports', () => {
      require('../../utils/logger');
      expect(DailyRotateFile).toHaveBeenCalledTimes(3);
    });

    it('should create winston logger', () => {
      require('../../utils/logger');
      expect(winston.createLogger).toHaveBeenCalled();
    });
  });

  describe('Logger Functions', () => {
    let logger: any;
    let logError: any, logWarn: any, logInfo: any, logHttp: any, logDebug: any;

    beforeEach(() => {
      const loggerModule = require('../../utils/logger');
      
      logger = loggerModule.default;
      logError = loggerModule.logError;
      logWarn = loggerModule.logWarn;
      logInfo = loggerModule.logInfo;
      logHttp = loggerModule.logHttp;
      logDebug = loggerModule.logDebug;
    });

    it('should have all logging functions', () => {
      expect(logError).toBeDefined();
      expect(logWarn).toBeDefined();
      expect(logInfo).toBeDefined();
      expect(logHttp).toBeDefined();
      expect(logDebug).toBeDefined();
    });

    it('should log error with context', () => {
      const message = 'Test error';
      const error = new Error('Test error object');
      const context = { userId: '123' };

      logError(message, error, context);

      expect(mockLogger.error).toHaveBeenCalledWith(
        expect.stringContaining(message)
      );
    });

    it('should log error without error object', () => {
      const message = 'Simple error';
      
      logError(message);

      expect(mockLogger.error).toHaveBeenCalledWith(
        expect.stringContaining(message)
      );
    });

    it('should log to console in non-production environment', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      
      // Reload module with development environment
      jest.resetModules();
      const { logError: devLogError } = require('../../utils/logger');
      
      devLogError('Development error', new Error('Test'));
      
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('ERROR:'),
        expect.any(Object)
      );
      
      process.env.NODE_ENV = originalEnv;
    });

    it('should log warning with context', () => {
      const message = 'Test warning';
      const context = { action: 'test' };

      logWarn(message, context);

      expect(mockLogger.warn).toHaveBeenCalledWith(
        expect.stringContaining(message)
      );
    });

    it('should log info with context', () => {
      const message = 'Test info';
      const context = { userId: '456' };

      logInfo(message, context);

      expect(mockLogger.info).toHaveBeenCalledWith(
        expect.stringContaining(message)
      );
    });

    it('should log HTTP with context', () => {
      const message = 'HTTP request';
      const context = { method: 'GET', url: '/test' };

      logHttp(message, context);

      expect(mockLogger.http).toHaveBeenCalledWith(
        expect.stringContaining(message)
      );
    });

    it('should log debug with context', () => {
      const message = 'Debug message';
      const context = { debug: true };

      logDebug(message, context);

      expect(mockLogger.debug).toHaveBeenCalledWith(
        expect.stringContaining(message)
      );
    });
  });

  describe('HTTP Logger Middleware', () => {
    let httpLogger: any;
    let req: any, res: any, next: jest.Mock;

    beforeEach(() => {
      const loggerModule = require('../../utils/logger');
      httpLogger = loggerModule.httpLogger;

      req = {
        method: 'GET',
        originalUrl: '/api/test',
        ip: '127.0.0.1',
        get: jest.fn((header) => {
          if (header === 'User-Agent') return 'Test Agent';
          return undefined;
        }),
        body: { test: true },
        query: { page: 1 },
        params: { id: '123' },
      };

      res = {
        statusCode: 200,
        on: jest.fn(),
      };

      next = jest.fn();
    });

    it('should log incoming requests', () => {
      httpLogger(req, res, next);

      expect(mockLogger.http).toHaveBeenCalledWith(
        expect.stringContaining('Incoming GET /api/test')
      );
      expect(next).toHaveBeenCalled();
    });

    it('should log successful responses', () => {
      httpLogger(req, res, next);

      // Simulate response finish
      const finishCallback = res.on.mock.calls.find((call: any[]) => call[0] === 'finish')[1];
      finishCallback();

      expect(mockLogger.info).toHaveBeenCalledWith(
        expect.stringContaining('HTTP GET /api/test - 200')
      );
    });

    it('should log error responses as warnings', () => {
      res.statusCode = 404;
      httpLogger(req, res, next);

      // Simulate response finish
      const finishCallback = res.on.mock.calls.find((call: any[]) => call[0] === 'finish')[1];
      finishCallback();

      expect(mockLogger.warn).toHaveBeenCalledWith(
        expect.stringContaining('HTTP GET /api/test - 404')
      );
    });
  });

  describe('Global Error Handling', () => {
    let setupGlobalErrorHandling: any;
    let originalExit: any;
    let originalListeners: any;

    beforeAll(() => {
      originalExit = process.exit;
      originalListeners = {
        uncaughtException: process.listeners('uncaughtException'),
        unhandledRejection: process.listeners('unhandledRejection'),
        SIGTERM: process.listeners('SIGTERM'),
        SIGINT: process.listeners('SIGINT'),
      };
    });

    beforeEach(() => {
      const loggerModule = require('../../utils/logger');
      setupGlobalErrorHandling = loggerModule.setupGlobalErrorHandling;

      // Remove existing listeners
      process.removeAllListeners('uncaughtException');
      process.removeAllListeners('unhandledRejection');
      process.removeAllListeners('SIGTERM');
      process.removeAllListeners('SIGINT');

      // Mock process.exit
      process.exit = jest.fn() as any;
    });

    afterEach(() => {
      // Remove test listeners
      process.removeAllListeners('uncaughtException');
      process.removeAllListeners('unhandledRejection');
      process.removeAllListeners('SIGTERM');
      process.removeAllListeners('SIGINT');
      
      // Restore process.exit
      process.exit = originalExit;
    });

    afterAll(() => {
      // Restore original listeners
      Object.entries(originalListeners).forEach(([event, listeners]: [string, any]) => {
        listeners.forEach((listener: any) => {
          process.on(event as any, listener);
        });
      });
    });

    it('should setup all error handlers', () => {
      setupGlobalErrorHandling();

      expect(process.listenerCount('uncaughtException')).toBe(1);
      expect(process.listenerCount('unhandledRejection')).toBe(1);
      expect(process.listenerCount('SIGTERM')).toBe(1);
      expect(process.listenerCount('SIGINT')).toBe(1);
    });

    it('should handle uncaught exceptions', () => {
      setupGlobalErrorHandling();

      const error = new Error('Uncaught error');
      process.emit('uncaughtException', error);

      expect(mockLogger.error).toHaveBeenCalledWith(
        expect.stringContaining('Uncaught Exception')
      );
      expect(process.exit).toHaveBeenCalledWith(1);
    });

    it('should handle unhandled rejections', () => {
      setupGlobalErrorHandling();

      const reason = 'Rejection reason';
      const promise = Promise.resolve();
      process.emit('unhandledRejection', reason, promise);

      expect(mockLogger.error).toHaveBeenCalledWith(
        expect.stringContaining('Unhandled Rejection')
      );
      expect(process.exit).toHaveBeenCalledWith(1);
    });

    it('should handle SIGTERM', () => {
      setupGlobalErrorHandling();

      process.emit('SIGTERM');

      expect(mockLogger.info).toHaveBeenCalledWith(
        expect.stringContaining('SIGTERM received')
      );
      expect(process.exit).toHaveBeenCalledWith(0);
    });

    it('should handle SIGINT', () => {
      setupGlobalErrorHandling();

      process.emit('SIGINT');

      expect(mockLogger.info).toHaveBeenCalledWith(
        expect.stringContaining('SIGINT received')
      );
      expect(process.exit).toHaveBeenCalledWith(0);
    });
  });

  describe('Environment Configuration', () => {
    const originalEnv = process.env.NODE_ENV;

    beforeEach(() => {
      jest.clearAllMocks();
      jest.resetModules();
    });

    afterEach(() => {
      process.env.NODE_ENV = originalEnv;
    });

    it('should configure for production', () => {
      process.env.NODE_ENV = 'production';
      
      require('../../utils/logger');
      
      // Check if createLogger was called
      expect(winston.createLogger).toHaveBeenCalled();
      
      // Get the call arguments
      const createLoggerCall = (winston.createLogger as jest.Mock).mock.calls[0][0];
      
      // Check if level is set to 'info' in production
      expect(createLoggerCall.level).toBe('info');
    });

    it('should configure for development', () => {
      process.env.NODE_ENV = 'development';
      
      require('../../utils/logger');
      
      // Check if createLogger was called
      expect(winston.createLogger).toHaveBeenCalled();
      
      // Get the call arguments
      const createLoggerCall = (winston.createLogger as jest.Mock).mock.calls[0][0];
      
      // Check if level is set to 'debug' in development
      expect(createLoggerCall.level).toBe('debug');
    });

    it('should add console transport in non-production', () => {
      process.env.NODE_ENV = 'development';
      
      // Create a new mock logger for this test
      const devMockLogger = {
        info: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
        debug: jest.fn(),
        http: jest.fn(),
        add: jest.fn(),
      };
      
      (winston.createLogger as jest.Mock).mockReturnValue(devMockLogger);
      
      require('../../utils/logger');
      
      // Check if add was called to add console transport
      expect(devMockLogger.add).toHaveBeenCalled();
    });
  });
});