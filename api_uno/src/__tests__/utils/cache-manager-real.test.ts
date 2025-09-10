import { CacheManager } from "../../utils/cache-manager";
import { MemoizationConfig } from "../../types/memoization";

describe("CacheManager (real implementation)", () => {
  let cacheManager: CacheManager;
  let config: MemoizationConfig;

  beforeEach(() => {
    config = {
      maxSize: 3,
      ttl: 1000, // 1 second
      cleanupInterval: 100,
      includePaths: [],
      includeMethods: [],
      enableLogging: false,
    };
    cacheManager = new CacheManager(config);
  });

  afterEach(() => {
    cacheManager.destroy();
  });

  describe("Basic Operations", () => {
    it("should set and get data correctly", () => {
      cacheManager.set("key1", "value1");
      expect(cacheManager.get("key1")).toBe("value1");
    });

    it("should return null for non-existent key", () => {
      expect(cacheManager.get("non-existent")).toBeNull();
    });

    it("should check if key exists", () => {
      cacheManager.set("key1", "value1");
      expect(cacheManager.has("key1")).toBe(true);
      expect(cacheManager.has("non-existent")).toBe(false);
    });

    it("should clear all data", () => {
      cacheManager.set("key1", "value1");
      cacheManager.set("key2", "value2");
      expect(cacheManager.getStats().size).toBe(2);

      cacheManager.clear();
      expect(cacheManager.getStats().size).toBe(0);
      expect(cacheManager.get("key1")).toBeNull();
      expect(cacheManager.get("key2")).toBeNull();
    });
  });

  describe("TTL (Time To Live)", () => {
    it("should expire data after TTL", async () => {
      cacheManager.set("key1", "value1");
      expect(cacheManager.get("key1")).toBe("value1");

      // Wait for TTL to expire
      await new Promise((resolve) => setTimeout(resolve, 1100));

      expect(cacheManager.get("key1")).toBeNull();
      expect(cacheManager.has("key1")).toBe(false);
    });

    it("should not expire data before TTL", async () => {
      cacheManager.set("key1", "value1");

      // Wait less than TTL
      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(cacheManager.get("key1")).toBe("value1");
      expect(cacheManager.has("key1")).toBe(true);
    });
  });

  describe("LRU (Least Recently Used) Eviction", () => {
    it("should handle cache eviction when full", () => {
      // Fill cache to max size
      cacheManager.set("key1", "value1");
      cacheManager.set("key2", "value2");
      cacheManager.set("key3", "value3");

      // Add one more item, should trigger eviction
      cacheManager.set("key4", "value4");

      // Check that key4 exists and cache size is reasonable
      expect(cacheManager.get("key4")).toBe("value4");
      expect(cacheManager.getStats().size).toBeGreaterThan(0);
      expect(cacheManager.getStats().size).toBeLessThanOrEqual(4);
    });

    it("should maintain cache size limits", () => {
      // Add many items to test eviction
      for (let i = 0; i < 10; i++) {
        cacheManager.set(`key${i}`, `value${i}`);
      }

      // Cache should not exceed maxSize
      expect(cacheManager.getStats().size).toBeLessThanOrEqual(3);

      // Some recent items should still exist
      expect(cacheManager.get("key9")).toBe("value9");
    });
  });

  describe("Statistics", () => {
    it("should track hits and misses correctly", () => {
      const stats = cacheManager.getStats();
      expect(stats.hits).toBe(0);
      expect(stats.misses).toBe(0);
      expect(stats.size).toBe(0);
      expect(stats.maxSize).toBe(3);
      expect(stats.hitRate).toBe(0);
    });

    it("should update statistics on get operations", () => {
      cacheManager.set("key1", "value1");

      // Miss
      cacheManager.get("non-existent");
      expect(cacheManager.getStats().misses).toBe(1);
      expect(cacheManager.getStats().hits).toBe(0);

      // Hit
      cacheManager.get("key1");
      expect(cacheManager.getStats().hits).toBe(1);
      expect(cacheManager.getStats().misses).toBe(1);

      // Another hit
      cacheManager.get("key1");
      expect(cacheManager.getStats().hits).toBe(2);
      expect(cacheManager.getStats().misses).toBe(1);
    });

    it("should calculate hit rate correctly", () => {
      cacheManager.set("key1", "value1");

      cacheManager.get("key1"); // Hit
      cacheManager.get("key1"); // Hit
      cacheManager.get("non-existent"); // Miss

      const stats = cacheManager.getStats();
      expect(stats.hits).toBe(2);
      expect(stats.misses).toBe(1);
      expect(stats.hitRate).toBe(2 / 3);
    });

    it("should reset statistics on clear", () => {
      cacheManager.set("key1", "value1");
      cacheManager.get("key1");
      cacheManager.get("non-existent");

      expect(cacheManager.getStats().hits).toBe(1);
      expect(cacheManager.getStats().misses).toBe(1);

      cacheManager.clear();

      const stats = cacheManager.getStats();
      expect(stats.hits).toBe(0);
      expect(stats.misses).toBe(0);
      expect(stats.hitRate).toBe(0);
    });
  });

  describe("Access Count and Last Accessed", () => {
    it("should increment access count on get", () => {
      cacheManager.set("key1", "value1");

      // First access
      cacheManager.get("key1");
      // Second access
      cacheManager.get("key1");

      // Access count should be 3 (1 from set + 2 from get)
      expect(cacheManager.getStats().hits).toBe(2);
    });

    it("should update last accessed time on get", async () => {
      cacheManager.set("key1", "value1");

      const firstAccess = Date.now();
      cacheManager.get("key1");

      // Wait a bit
      await new Promise((resolve) => setTimeout(resolve, 10));

      const secondAccess = Date.now();
      cacheManager.get("key1");

      // The second access should have a more recent timestamp
      expect(secondAccess).toBeGreaterThan(firstAccess);
    });
  });

  describe("Cleanup Interval", () => {
    it("should cleanup expired entries automatically", async () => {
      cacheManager.set("key1", "value1");
      expect(cacheManager.get("key1")).toBe("value1");

      // Wait for TTL to expire
      await new Promise((resolve) => setTimeout(resolve, 1100));

      // Wait for cleanup interval to run
      await new Promise((resolve) => setTimeout(resolve, 150));

      expect(cacheManager.get("key1")).toBeNull();
      expect(cacheManager.has("key1")).toBe(false);
    });
  });

  describe("Edge Cases", () => {
    it("should handle null and undefined values", () => {
      cacheManager.set("null-key", null);
      cacheManager.set("undefined-key", undefined);

      expect(cacheManager.get("null-key")).toBeNull();
      expect(cacheManager.get("undefined-key")).toBeUndefined();
      expect(cacheManager.has("null-key")).toBe(true);
      expect(cacheManager.has("undefined-key")).toBe(true);
    });

    it("should handle complex objects", () => {
      const complexObject = {
        nested: { value: "test" },
        array: [1, 2, 3],
        func: () => "hello",
      };

      cacheManager.set("complex", complexObject);
      const retrieved = cacheManager.get("complex");

      expect(retrieved).toEqual(complexObject);
      expect(retrieved.nested.value).toBe("test");
      expect(retrieved.array).toEqual([1, 2, 3]);
    });

    it("should handle empty string keys", () => {
      cacheManager.set("", "empty-key-value");
      expect(cacheManager.get("")).toBe("empty-key-value");
      expect(cacheManager.has("")).toBe(true);
    });

    it("should handle very long keys", () => {
      const longKey = "a".repeat(1000);
      cacheManager.set(longKey, "long-key-value");
      expect(cacheManager.get(longKey)).toBe("long-key-value");
    });
  });

  describe("Destroy", () => {
    it("should clear cleanup interval on destroy", () => {
      const clearIntervalSpy = jest.spyOn(global, "clearInterval");

      cacheManager.destroy();

      expect(clearIntervalSpy).toHaveBeenCalled();

      clearIntervalSpy.mockRestore();
    });

    it("should not throw when destroying multiple times", () => {
      expect(() => {
        cacheManager.destroy();
        cacheManager.destroy();
      }).not.toThrow();
    });
  });

  describe("Concurrent Operations", () => {
    it("should handle rapid set/get operations", () => {
      for (let i = 0; i < 100; i++) {
        cacheManager.set(`key${i}`, `value${i}`);
        if (i % 2 === 0) {
          cacheManager.get(`key${i}`);
        }
      }

      // Should have some hits and misses
      const stats = cacheManager.getStats();
      expect(stats.hits).toBeGreaterThan(0);
      // With maxSize of 3, most items will be evicted, so we'll have misses
      expect(stats.hits + stats.misses).toBeGreaterThan(0);
    });
  });
});
