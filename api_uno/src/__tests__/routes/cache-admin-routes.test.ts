// Mock cache config first
const mockCacheConfig = {
  maxSize: 100,
  ttl: 1000,
  includePaths: ["/test"],
  includeMethods: ["GET"],
  enableLogging: false,
  cleanupInterval: 5000,
};

// Mock MemoizationMiddleware
const mockCache = {
  getStats: jest.fn(),
  clearCache: jest.fn(),
};

jest.mock("../../middleware/memoization", () => ({
  MemoizationMiddleware: jest.fn().mockImplementation(() => mockCache),
}));

// Mock UNOCacheConfig
jest.mock("../../middleware/uno-cache-config", () => ({
  UNOCacheConfig: {
    getCardsConfig: jest.fn().mockReturnValue(mockCacheConfig),
    getPlayersConfig: jest.fn().mockReturnValue(mockCacheConfig),
    getActiveGamesConfig: jest.fn().mockReturnValue(mockCacheConfig),
    getScoresConfig: jest.fn().mockReturnValue(mockCacheConfig),
    getRulesConfig: jest.fn().mockReturnValue(mockCacheConfig),
    getStatsConfig: jest.fn().mockReturnValue(mockCacheConfig),
  },
}));

// Import after mocking
import request from "supertest";
import express from "express";
import cacheAdminRoutes from "../../routes/cache-admin-routes";

describe("CacheAdminRoutes", () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use("/cache-admin", cacheAdminRoutes);

    // Reset all mocks
    jest.clearAllMocks();

    // Default mock implementations
    mockCache.getStats.mockReturnValue({
      hits: 10,
      misses: 5,
      size: 3,
      maxSize: 100,
      hitRate: 0.67,
    });
  });

  describe("GET /stats", () => {
    it("should return aggregated stats for all caches", async () => {
      const response = await request(app).get("/cache-admin/stats");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty("timestamp");
      expect(response.body.data).toHaveProperty("caches");
      expect(response.body.data).toHaveProperty("aggregated");

      // Check aggregated stats
      const aggregated = response.body.data.aggregated;
      expect(aggregated).toHaveProperty("totalHits");
      expect(aggregated).toHaveProperty("totalMisses");
      expect(aggregated).toHaveProperty("totalSize");
      expect(aggregated).toHaveProperty("totalMaxSize");
      expect(aggregated).toHaveProperty("overallHitRate");

      // Should call getStats for each cache
      expect(mockCache.getStats).toHaveBeenCalledTimes(6); // 6 types of caches
    });

    it("should calculate correct aggregated statistics", async () => {
      // Mock different stats for better testing
      mockCache.getStats
        .mockReturnValueOnce({ hits: 10, misses: 2, size: 5, maxSize: 100 }) // cards
        .mockReturnValueOnce({ hits: 5, misses: 3, size: 3, maxSize: 50 }) // players
        .mockReturnValueOnce({ hits: 8, misses: 1, size: 4, maxSize: 75 }) // games
        .mockReturnValueOnce({ hits: 3, misses: 7, size: 2, maxSize: 30 }) // scores
        .mockReturnValueOnce({ hits: 12, misses: 0, size: 6, maxSize: 120 }) // rules
        .mockReturnValueOnce({ hits: 2, misses: 8, size: 1, maxSize: 25 }); // stats

      const response = await request(app).get("/cache-admin/stats");

      const aggregated = response.body.data.aggregated;
      expect(aggregated.totalHits).toBe(40);
      expect(aggregated.totalMisses).toBe(21);
      expect(aggregated.totalSize).toBe(21);
      expect(aggregated.totalMaxSize).toBe(400);
      expect(aggregated.overallHitRate).toBe(40 / 61); // 40/(40+21)
    });

    it("should handle zero hits and misses", async () => {
      mockCache.getStats.mockReturnValue({
        hits: 0,
        misses: 0,
        size: 0,
        maxSize: 100,
      });

      const response = await request(app).get("/cache-admin/stats");

      const aggregated = response.body.data.aggregated;
      expect(aggregated.overallHitRate).toBe(0);
    });

    it("should handle errors gracefully", async () => {
      mockCache.getStats.mockImplementation(() => {
        throw new Error("Cache error");
      });

      const response = await request(app).get("/cache-admin/stats");

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe("Erro ao obter estatísticas do cache");
      expect(response.body.details).toBe("Cache error");
    });
  });

  describe("GET /stats/:cacheName", () => {
    it("should return stats for specific cache", async () => {
      const response = await request(app).get("/cache-admin/stats/cards");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.cacheName).toBe("cards");
      expect(response.body.data).toHaveProperty("timestamp");
      expect(response.body.data).toHaveProperty("stats");
      expect(mockCache.getStats).toHaveBeenCalledTimes(1);
    });

    it("should return 404 for non-existent cache", async () => {
      const response = await request(app).get("/cache-admin/stats/nonexistent");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe("Cache 'nonexistent' não encontrado");
    });

    it("should handle all valid cache names", async () => {
      const validCaches = [
        "cards",
        "players",
        "games",
        "scores",
        "rules",
        "stats",
      ];

      for (const cacheName of validCaches) {
        const response = await request(app).get(
          `/cache-admin/stats/${cacheName}`
        );
        expect(response.status).toBe(200);
        expect(response.body.data.cacheName).toBe(cacheName);
      }

      expect(mockCache.getStats).toHaveBeenCalledTimes(validCaches.length);
    });

    it("should handle errors in specific cache stats", async () => {
      mockCache.getStats.mockImplementation(() => {
        throw new Error("Specific cache error");
      });

      const response = await request(app).get("/cache-admin/stats/cards");

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.details).toBe("Specific cache error");
    });
  });

  describe("DELETE /clear/:cacheName", () => {
    it("should clear specific cache successfully", async () => {
      const response = await request(app).delete("/cache-admin/clear/players");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        "Cache 'players' foi limpo com sucesso"
      );
      expect(response.body).toHaveProperty("timestamp");
      expect(mockCache.clearCache).toHaveBeenCalledTimes(1);
    });

    it("should return 404 for non-existent cache", async () => {
      const response = await request(app).delete("/cache-admin/clear/invalid");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe("Cache 'invalid' não encontrado");
      expect(mockCache.clearCache).not.toHaveBeenCalled();
    });

    it("should handle all valid cache names for clearing", async () => {
      const validCaches = [
        "cards",
        "players",
        "games",
        "scores",
        "rules",
        "stats",
      ];

      for (const cacheName of validCaches) {
        const response = await request(app).delete(
          `/cache-admin/clear/${cacheName}`
        );
        expect(response.status).toBe(200);
        expect(response.body.message).toContain(
          `Cache '${cacheName}' foi limpo`
        );
      }

      expect(mockCache.clearCache).toHaveBeenCalledTimes(validCaches.length);
    });

    it("should handle errors in cache clearing", async () => {
      mockCache.clearCache.mockImplementation(() => {
        throw new Error("Clear cache error");
      });

      const response = await request(app).delete("/cache-admin/clear/cards");

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe("Erro ao limpar o cache");
      expect(response.body.details).toBe("Clear cache error");
    });
  });

  describe("DELETE /clear", () => {
    it("should clear all caches successfully", async () => {
      const response = await request(app).delete("/cache-admin/clear");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        "Todos os caches foram limpos com sucesso"
      );
      expect(response.body).toHaveProperty("timestamp");
      expect(response.body.clearedCaches).toEqual([
        "cards",
        "players",
        "games",
        "scores",
        "rules",
        "stats",
      ]);
      expect(mockCache.clearCache).toHaveBeenCalledTimes(6); // All 6 caches
    });

    it("should handle errors when clearing all caches", async () => {
      mockCache.clearCache.mockImplementation(() => {
        throw new Error("Clear all error");
      });

      const response = await request(app).delete("/cache-admin/clear");

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe("Erro ao limpar os caches");
      expect(response.body.details).toBe("Clear all error");
    });
  });

  describe("GET /info", () => {
    it("should return information about all configured caches", async () => {
      const response = await request(app).get("/cache-admin/info");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty("timestamp");
      expect(response.body.data).toHaveProperty("totalCaches", 6);
      expect(response.body.data).toHaveProperty("caches");

      const caches = response.body.data.caches;
      expect(caches).toHaveLength(6);

      const expectedCacheNames = [
        "cards",
        "players",
        "games",
        "scores",
        "rules",
        "stats",
      ];
      caches.forEach((cache: any, index: number) => {
        expect(cache.name).toBe(expectedCacheNames[index]);
        expect(cache.config).toHaveProperty("maxSize");
        expect(cache.config).toHaveProperty("ttl");
        expect(cache.config).toHaveProperty("includePaths");
        expect(cache.config).toHaveProperty("includeMethods");
      });

      expect(mockCache.getStats).toHaveBeenCalledTimes(6); // Called for maxSize
    });

    it("should handle errors in cache info retrieval", async () => {
      mockCache.getStats.mockImplementation(() => {
        throw new Error("Info retrieval error");
      });

      const response = await request(app).get("/cache-admin/info");

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe("Erro ao obter informações dos caches");
      expect(response.body.details).toBe("Info retrieval error");
    });
  });

  describe("Error handling with non-Error objects", () => {
    it("should handle non-Error exceptions in stats", async () => {
      mockCache.getStats.mockImplementation(() => {
        throw "String error";
      });

      const response = await request(app).get("/cache-admin/stats");

      expect(response.status).toBe(500);
      expect(response.body.details).toBe("Erro desconhecido");
    });

    it("should handle non-Error exceptions in clearing", async () => {
      mockCache.clearCache.mockImplementation(() => {
        throw { custom: "error object" };
      });

      const response = await request(app).delete("/cache-admin/clear/cards");

      expect(response.status).toBe(500);
      expect(response.body.details).toBe("Erro desconhecido");
    });
  });
});
