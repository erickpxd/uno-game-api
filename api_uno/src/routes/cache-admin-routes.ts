import { Router, Request, Response } from "express";
import { MemoizationMiddleware } from "../middleware/memoization";
import { UNOCacheConfig } from "../middleware/uno-cache-config";

const router = Router();

// Instâncias de cache para diferentes tipos de dados
const caches = {
  cards: new MemoizationMiddleware(UNOCacheConfig.getCardsConfig()),
  players: new MemoizationMiddleware(UNOCacheConfig.getPlayersConfig()),
  games: new MemoizationMiddleware(UNOCacheConfig.getActiveGamesConfig()),
  scores: new MemoizationMiddleware(UNOCacheConfig.getScoresConfig()),
  rules: new MemoizationMiddleware(UNOCacheConfig.getRulesConfig()),
  stats: new MemoizationMiddleware(UNOCacheConfig.getStatsConfig()),
};

// Rota para obter estatísticas de todos os caches
router.get("/stats", (req: Request, res: Response) => {
  try {
    const allStats = {
      timestamp: new Date().toISOString(),
      caches: {} as any,
    };

    // Coletar estatísticas de cada cache
    Object.entries(caches).forEach(([name, cache]) => {
      allStats.caches[name] = cache.getStats();
    });

    // Calcular estatísticas agregadas
    const totalHits = Object.values(allStats.caches).reduce(
      (sum: number, cache: any) => sum + cache.hits,
      0
    );
    const totalMisses = Object.values(allStats.caches).reduce(
      (sum: number, cache: any) => sum + cache.misses,
      0
    );
    const totalSize = Object.values(allStats.caches).reduce(
      (sum: number, cache: any) => sum + cache.size,
      0
    );
    const totalMaxSize = Object.values(allStats.caches).reduce(
      (sum: number, cache: any) => sum + cache.maxSize,
      0
    );

    (allStats as any).aggregated = {
      totalHits,
      totalMisses,
      totalSize,
      totalMaxSize,
      overallHitRate:
        totalHits + totalMisses > 0 ? totalHits / (totalHits + totalMisses) : 0,
    };

    res.json({
      success: true,
      data: allStats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Erro ao obter estatísticas do cache",
      details: error instanceof Error ? error.message : "Erro desconhecido",
    });
  }
});

// Rota para obter estatísticas de um cache específico
router.get("/stats/:cacheName", (req: Request, res: Response): void => {
  try {
    const { cacheName } = req.params;

    if (!caches[cacheName as keyof typeof caches]) {
      res.status(404).json({
        success: false,
        error: `Cache '${cacheName}' não encontrado`,
      });
      return;
    }

    const stats = caches[cacheName as keyof typeof caches].getStats();

    res.json({
      success: true,
      data: {
        cacheName,
        timestamp: new Date().toISOString(),
        stats,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Erro ao obter estatísticas do cache",
      details: error instanceof Error ? error.message : "Erro desconhecido",
    });
  }
});

// Rota para limpar um cache específico
router.delete("/clear/:cacheName", (req: Request, res: Response): void => {
  try {
    const { cacheName } = req.params;

    if (!caches[cacheName as keyof typeof caches]) {
      res.status(404).json({
        success: false,
        error: `Cache '${cacheName}' não encontrado`,
      });
      return;
    }

    caches[cacheName as keyof typeof caches].clearCache();

    res.json({
      success: true,
      message: `Cache '${cacheName}' foi limpo com sucesso`,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Erro ao limpar o cache",
      details: error instanceof Error ? error.message : "Erro desconhecido",
    });
  }
});

// Rota para limpar todos os caches
router.delete("/clear", (req: Request, res: Response) => {
  try {
    Object.entries(caches).forEach(([name, cache]) => {
      cache.clearCache();
    });

    res.json({
      success: true,
      message: "Todos os caches foram limpos com sucesso",
      timestamp: new Date().toISOString(),
      clearedCaches: Object.keys(caches),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Erro ao limpar os caches",
      details: error instanceof Error ? error.message : "Erro desconhecido",
    });
  }
});

// Rota para obter informações sobre os caches configurados
router.get("/info", (req: Request, res: Response) => {
  try {
    const cacheInfo = Object.entries(caches).map(([name, cache]) => ({
      name,
      config: {
        maxSize: cache.getStats().maxSize,
        ttl: "Configurado via UNOCacheConfig",
        includePaths: "Configurado via UNOCacheConfig",
        includeMethods: "Configurado via UNOCacheConfig",
      },
    }));

    res.json({
      success: true,
      data: {
        timestamp: new Date().toISOString(),
        totalCaches: cacheInfo.length,
        caches: cacheInfo,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Erro ao obter informações dos caches",
      details: error instanceof Error ? error.message : "Erro desconhecido",
    });
  }
});

export default router;
