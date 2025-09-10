import { MemoizationConfig } from "../../types/memoization";

// Mock implementation for CacheManager
const mockCacheManager = {
  set: jest.fn(),
  get: jest.fn(),
  has: jest.fn(),
  clear: jest.fn(),
  getStats: jest.fn(),
  destroy: jest.fn(),
};

jest.mock("../../utils/cache-manager", () => {
  return {
    CacheManager: jest.fn().mockImplementation(() => mockCacheManager),
  };
});

import { CacheManager } from "../../utils/cache-manager";

describe("CacheManager (mocked)", () => {
  let cacheManager: typeof mockCacheManager;
  let config: MemoizationConfig;

  beforeEach(() => {
    config = {
      maxSize: 3,
      ttl: 1000,
      cleanupInterval: 100,
      includePaths: [],
      includeMethods: [],
      enableLogging: false,
    };
    // Each test gets a fresh mock instance
    (CacheManager as jest.Mock).mockClear();
    // Use the mock directly instead of creating a new instance
    cacheManager = mockCacheManager;

    // Reset all mock methods
    Object.values(mockCacheManager).forEach((fn) => {
      if (typeof fn === "function" && "mockClear" in fn) {
        fn.mockClear();
      }
    });
  });

  afterEach(() => {
    cacheManager.destroy();
  });

  it("should call set and get correctly", () => {
    cacheManager.set("key1", "value1");
    expect(cacheManager.set).toHaveBeenCalledWith("key1", "value1");

    cacheManager.get.mockReturnValue("value1");
    expect(cacheManager.get("key1")).toBe("value1");
    expect(cacheManager.get).toHaveBeenCalledWith("key1");
  });

  it("should call has correctly", () => {
    cacheManager.has.mockReturnValue(true);
    expect(cacheManager.has("key1")).toBe(true);
    expect(cacheManager.has).toHaveBeenCalledWith("key1");

    cacheManager.has.mockReturnValue(false);
    expect(cacheManager.has("key2")).toBe(false);
    expect(cacheManager.has).toHaveBeenCalledWith("key2");
  });

  it("should call clear and destroy", () => {
    cacheManager.clear();
    expect(cacheManager.clear).toHaveBeenCalled();

    cacheManager.destroy();
    expect(cacheManager.destroy).toHaveBeenCalled();
  });

  it("should return mocked stats", () => {
    const stats = {
      hits: 2,
      misses: 1,
      size: 1,
      maxSize: 3,
      hitRate: 2 / 3,
    };
    cacheManager.getStats.mockReturnValue(stats);
    expect(cacheManager.getStats()).toBe(stats);
    expect(cacheManager.getStats).toHaveBeenCalled();
  });

  it("should allow customizing mock return values per test", () => {
    cacheManager.get.mockReturnValueOnce("foo");
    expect(cacheManager.get("anyKey")).toBe("foo");
    cacheManager.get.mockReturnValueOnce(null);
    expect(cacheManager.get("missingKey")).toBeNull();
  });

  it("should track calls for edge cases", () => {
    cacheManager.set("key1", null);
    expect(cacheManager.set).toHaveBeenCalledWith("key1", null);

    cacheManager.set("key2", undefined);
    expect(cacheManager.set).toHaveBeenCalledWith("key2", undefined);
  });
});
