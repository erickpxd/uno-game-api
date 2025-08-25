import { Router } from 'express';
import { MemoizationMiddleware } from './memoization';
import { UNOCacheConfig } from './uno-cache-config';

// Exemplo de como usar o middleware de cache em diferentes rotas
export function createCachedRouter(): Router {
  const router = Router();

  // Middleware de cache para cartas (cache longo)
  const cardsCache = new MemoizationMiddleware(UNOCacheConfig.getCardsConfig());
  
  // Middleware de cache para jogadores (cache médio)
  const playersCache = new MemoizationMiddleware(UNOCacheConfig.getPlayersConfig());
  
  // Middleware de cache para jogos ativos (cache curto)
  const gamesCache = new MemoizationMiddleware(UNOCacheConfig.getActiveGamesConfig());

  // Aplicar cache específico para cada tipo de rota
  router.use('/cards', cardsCache.middleware);
  router.use('/players', playersCache.middleware);
  router.use('/games', gamesCache.middleware);

  // Exemplo de rota que usa o cache
  router.get('/cards', (req, res) => {
    // Esta resposta será automaticamente cacheada
    res.json({
      message: 'Lista de cartas do UNO',
      cards: [
        { id: 1, name: 'Azul 0', color: 'blue', value: 0 },
        { id: 2, name: 'Azul 1', color: 'blue', value: 1 },
        // ... mais cartas
      ]
    });
  });

  router.get('/players', (req, res) => {
    // Esta resposta será automaticamente cacheada
    res.json({
      message: 'Lista de jogadores',
      players: [
        { id: 1, name: 'João', score: 150 },
        { id: 2, name: 'Maria', score: 200 },
        // ... mais jogadores
      ]
    });
  });

  router.get('/games', (req, res) => {
    // Esta resposta será automaticamente cacheada
    res.json({
      message: 'Jogos ativos',
      games: [
        { id: 1, players: 3, status: 'active' },
        { id: 2, players: 4, status: 'waiting' },
        // ... mais jogos
      ]
    });
  });

  return router;
}

// Exemplo de como usar o cache em uma aplicação Express
export function setupCacheMiddleware(app: any): void {
  // Cache padrão para todas as rotas da API
  const defaultCache = new MemoizationMiddleware(UNOCacheConfig.getDefaultConfig());
  
  // Aplicar cache padrão em todas as rotas /api
  app.use('/api', defaultCache.middleware);
  
  // Cache específico para estatísticas
  const statsCache = new MemoizationMiddleware(UNOCacheConfig.getStatsConfig());
  app.use('/api/stats', statsCache.middleware);
  
  // Cache específico para regras
  const rulesCache = new MemoizationMiddleware(UNOCacheConfig.getRulesConfig());
  app.use('/api/rules', rulesCache.middleware);
}

// Exemplo de como limpar o cache programaticamente
export function clearAllCaches(): void {
  const caches = [
    new MemoizationMiddleware(UNOCacheConfig.getCardsConfig()),
    new MemoizationMiddleware(UNOCacheConfig.getPlayersConfig()),
    new MemoizationMiddleware(UNOCacheConfig.getActiveGamesConfig()),
    new MemoizationMiddleware(UNOCacheConfig.getScoresConfig()),
    new MemoizationMiddleware(UNOCacheConfig.getRulesConfig()),
    new MemoizationMiddleware(UNOCacheConfig.getStatsConfig())
  ];

  caches.forEach(cache => cache.clearCache());
  console.log('Todos os caches foram limpos');
}
