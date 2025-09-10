// Mock winston logger first
const mockWinstonLogger = {
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
  http: jest.fn(),
  debug: jest.fn(),
  add: jest.fn(),
};

jest.mock("winston", () => ({
  createLogger: jest.fn(() => mockWinstonLogger),
  addColors: jest.fn(),
  transports: {
    Console: jest.fn(),
  },
  format: {
    combine: jest.fn(),
    timestamp: jest.fn(),
    colorize: jest.fn(),
    printf: jest.fn(),
    errors: jest.fn(),
    json: jest.fn(),
  },
}));

// Mock winston-daily-rotate-file
jest.mock("winston-daily-rotate-file", () => {
  return jest.fn();
});

// Mock fs
jest.mock("fs", () => ({
  existsSync: jest.fn(),
  mkdirSync: jest.fn(),
}));

// Mock path
jest.mock("path", () => ({
  join: jest.fn((...args) => args.join("/")),
}));

// Import after mocking
import {
  logError,
  logWarn,
  logInfo,
  logHttp,
  logDebug,
  httpLogger,
  setupGlobalErrorHandling,
} from "../../utils/logger";

describe("Logger Utils", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset environment
    delete process.env.NODE_ENV;
  });

  describe("logError()", () => {
    it("should log error message with structured data", () => {
      const message = "Test error message";
      const error = new Error("Test error");
      const context = { userId: 123 };

      logError(message, error, context);

      expect(mockWinstonLogger.error).toHaveBeenCalledWith(
        expect.stringContaining(message)
      );

      const loggedData = JSON.parse(mockWinstonLogger.error.mock.calls[0][0]);
      expect(loggedData.message).toBe(message);
      expect(loggedData.error).toBe(error.message);
      expect(loggedData.stack).toBe(error.stack);
      expect(loggedData.context).toEqual(context);
      expect(loggedData.timestamp).toBeDefined();
    });

    it("should handle error without Error object", () => {
      const message = "Simple error";
      const simpleError = "String error";

      logError(message, simpleError);

      const loggedData = JSON.parse(mockWinstonLogger.error.mock.calls[0][0]);
      expect(loggedData.error).toBe(simpleError);
      expect(loggedData.stack).toBeUndefined();
    });

    it("should handle error without context", () => {
      const message = "Error without context";

      logError(message);

      const loggedData = JSON.parse(mockWinstonLogger.error.mock.calls[0][0]);
      expect(loggedData.message).toBe(message);
      expect(loggedData.context).toBeUndefined();
    });

    it("should log to console in development", () => {
      process.env.NODE_ENV = "development";
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();

      logError("Dev error");

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it("should not log to console in production", () => {
      process.env.NODE_ENV = "production";
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();

      logError("Prod error");

      expect(consoleSpy).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe("logWarn()", () => {
    it("should log warning message with context", () => {
      const message = "Warning message";
      const context = { feature: "auth" };

      logWarn(message, context);

      const loggedData = JSON.parse(mockWinstonLogger.warn.mock.calls[0][0]);
      expect(loggedData.message).toBe(message);
      expect(loggedData.context).toEqual(context);
      expect(loggedData.timestamp).toBeDefined();
    });

    it("should log warning without context", () => {
      const message = "Warning without context";

      logWarn(message);

      const loggedData = JSON.parse(mockWinstonLogger.warn.mock.calls[0][0]);
      expect(loggedData.message).toBe(message);
      expect(loggedData.context).toBeUndefined();
    });
  });

  describe("logInfo()", () => {
    it("should log info message with context", () => {
      const message = "Info message";
      const context = { operation: "startup" };

      logInfo(message, context);

      const loggedData = JSON.parse(mockWinstonLogger.info.mock.calls[0][0]);
      expect(loggedData.message).toBe(message);
      expect(loggedData.context).toEqual(context);
      expect(loggedData.timestamp).toBeDefined();
    });

    it("should log info without context", () => {
      const message = "Simple info";

      logInfo(message);

      const loggedData = JSON.parse(mockWinstonLogger.info.mock.calls[0][0]);
      expect(loggedData.message).toBe(message);
      expect(loggedData.context).toBeUndefined();
    });
  });

  describe("logHttp()", () => {
    it("should log http message with context", () => {
      const message = "HTTP request";
      const context = { method: "GET", path: "/api/users" };

      logHttp(message, context);

      const loggedData = JSON.parse(mockWinstonLogger.http.mock.calls[0][0]);
      expect(loggedData.message).toBe(message);
      expect(loggedData.context).toEqual(context);
      expect(loggedData.timestamp).toBeDefined();
    });
  });

  describe("logDebug()", () => {
    it("should log debug message with context", () => {
      const message = "Debug message";
      const context = { step: "validation" };

      logDebug(message, context);

      const loggedData = JSON.parse(mockWinstonLogger.debug.mock.calls[0][0]);
      expect(loggedData.message).toBe(message);
      expect(loggedData.context).toEqual(context);
      expect(loggedData.timestamp).toBeDefined();
    });
  });

  describe("httpLogger middleware", () => {
    let mockReq: any;
    let mockRes: any;
    let mockNext: any;

    beforeEach(() => {
      mockReq = {
        method: "GET",
        originalUrl: "/api/test",
        ip: "127.0.0.1",
        get: jest.fn((header) => {
          if (header === "User-Agent") return "Test Agent";
          return undefined;
        }),
        body: { test: "data" },
        query: { page: "1" },
        params: { id: "123" },
      };

      mockRes = {
        statusCode: 200,
        on: jest.fn(),
      };

      mockNext = jest.fn();
    });

    it("should log incoming request", () => {
      httpLogger(mockReq, mockRes, mockNext);

      expect(mockWinstonLogger.http).toHaveBeenCalled();
      const loggedData = JSON.parse(mockWinstonLogger.http.mock.calls[0][0]);
      expect(loggedData.message).toContain("Incoming GET /api/test");
      expect(loggedData.context.method).toBe("GET");
      expect(loggedData.context.url).toBe("/api/test");
      expect(mockNext).toHaveBeenCalled();
    });

    it("should log response on finish with success status", () => {
      httpLogger(mockReq, mockRes, mockNext);

      // Simulate response finish
      const finishCallback = mockRes.on.mock.calls.find(
        (call: any) => call[0] === "finish"
      )[1];
      finishCallback();

      expect(mockWinstonLogger.info).toHaveBeenCalled();
    });

    it("should log response on finish with error status", () => {
      mockRes.statusCode = 404;
      httpLogger(mockReq, mockRes, mockNext);

      // Simulate response finish
      const finishCallback = mockRes.on.mock.calls.find(
        (call: any) => call[0] === "finish"
      )[1];
      finishCallback();

      expect(mockWinstonLogger.warn).toHaveBeenCalled();
    });

    it("should calculate request duration", () => {
      const startTime = Date.now();
      jest
        .spyOn(Date, "now")
        .mockReturnValueOnce(startTime)
        .mockReturnValueOnce(startTime + 100);

      httpLogger(mockReq, mockRes, mockNext);

      const finishCallback = mockRes.on.mock.calls.find(
        (call: any) => call[0] === "finish"
      )[1];
      finishCallback();

      const logCall = mockWinstonLogger.info.mock.calls[0][0];
      expect(logCall).toContain("100ms");

      jest.restoreAllMocks();
    });
  });

  describe("setupGlobalErrorHandling()", () => {
    let originalProcess: any;
    let mockExit: jest.SpyInstance;

    beforeEach(() => {
      originalProcess = process;
      mockExit = jest.spyOn(process, "exit").mockImplementation();
    });

    afterEach(() => {
      mockExit.mockRestore();
      // Remove listeners to avoid memory leaks in tests
      process.removeAllListeners("uncaughtException");
      process.removeAllListeners("unhandledRejection");
      process.removeAllListeners("SIGTERM");
      process.removeAllListeners("SIGINT");
    });

    it("should setup uncaught exception handler", () => {
      const processOnSpy = jest.spyOn(process, "on");

      setupGlobalErrorHandling();

      expect(processOnSpy).toHaveBeenCalledWith(
        "uncaughtException",
        expect.any(Function)
      );
    });

    it("should handle uncaught exception", () => {
      setupGlobalErrorHandling();

      const error = new Error("Uncaught error");
      process.emit("uncaughtException", error);

      expect(mockWinstonLogger.error).toHaveBeenCalled();
      expect(mockExit).toHaveBeenCalledWith(1);
    });

    it("should setup unhandled rejection handler", () => {
      const processOnSpy = jest.spyOn(process, "on");

      setupGlobalErrorHandling();

      expect(processOnSpy).toHaveBeenCalledWith(
        "unhandledRejection",
        expect.any(Function)
      );
    });

    it("should handle unhandled rejection", () => {
      setupGlobalErrorHandling();

      const reason = "Rejection reason";
      const promise = Promise.resolve();
      process.emit("unhandledRejection", reason, promise);

      expect(mockWinstonLogger.error).toHaveBeenCalled();
      expect(mockExit).toHaveBeenCalledWith(1);
    });

    it("should setup SIGTERM handler", () => {
      const processOnSpy = jest.spyOn(process, "on");

      setupGlobalErrorHandling();

      expect(processOnSpy).toHaveBeenCalledWith(
        "SIGTERM",
        expect.any(Function)
      );
    });

    it("should handle SIGTERM", () => {
      setupGlobalErrorHandling();

      process.emit("SIGTERM");

      expect(mockWinstonLogger.info).toHaveBeenCalled();
      expect(mockExit).toHaveBeenCalledWith(0);
    });

    it("should setup SIGINT handler", () => {
      const processOnSpy = jest.spyOn(process, "on");

      setupGlobalErrorHandling();

      expect(processOnSpy).toHaveBeenCalledWith("SIGINT", expect.any(Function));
    });

    it("should handle SIGINT", () => {
      setupGlobalErrorHandling();

      process.emit("SIGINT");

      expect(mockWinstonLogger.info).toHaveBeenCalled();
      expect(mockExit).toHaveBeenCalledWith(0);
    });
  });

  describe("Logger initialization", () => {
    beforeEach(() => {
      // Clear all modules cache before each test in this suite
      jest.resetModules();
      jest.clearAllMocks();
    });

    it("should create logs directory if it doesn't exist", () => {
      const fs = require("fs");
      const path = require("path");

      // Set up mocks before requiring the module
      fs.existsSync.mockReturnValue(false);
      path.join.mockImplementation((...args: any[]) => args.join("/"));

      // Import the module to trigger initialization
      require("../../utils/logger");

      expect(fs.existsSync).toHaveBeenCalled();
      expect(fs.mkdirSync).toHaveBeenCalledWith(
        expect.stringContaining("logs"),
        { recursive: true }
      );
    });

    it("should not create logs directory if it exists", () => {
      const fs = require("fs");
      const path = require("path");

      // Set up mocks before requiring the module
      fs.existsSync.mockReturnValue(true);
      path.join.mockImplementation((...args: any[]) => args.join("/"));

      // Import the module to trigger initialization
      require("../../utils/logger");

      expect(fs.existsSync).toHaveBeenCalled();
      expect(fs.mkdirSync).not.toHaveBeenCalled();
    });
  });
});
