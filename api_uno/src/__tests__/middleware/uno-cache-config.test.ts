import { UNOCacheConfig } from '../../middleware/uno-cache-config';
import { MemoizationConfig } from '../../types/memoization';

describe('UNOCacheConfig', () => {
  describe('getCardsConfig', () => {
    let config: MemoizationConfig;

    beforeEach(() => {
      config = UNOCacheConfig.getCardsConfig();
    });

    it('deve retornar configuração válida para cartas', () => {
      expect(config.maxSize).toBe(200);
      expect(config.ttl).toBe(900000); // 15 minutos
      expect(config.includePaths).toContain('/api/cards');
      expect(config.includePaths).toContain('/api/cards/*');
      expect(config.includeMethods).toContain('GET');
      expect(config.enableLogging).toBe(true);
    });

    it('deve ter configuração otimizada para dados estáticos', () => {
      expect(config.ttl).toBeGreaterThan(300000); // TTL maior para dados estáticos
      expect(config.maxSize).toBeGreaterThan(100); // Cache maior para cartas
    });
  });

  describe('getPlayersConfig', () => {
    let config: MemoizationConfig;

    beforeEach(() => {
      config = UNOCacheConfig.getPlayersConfig();
    });

    it('deve retornar configuração válida para jogadores', () => {
      expect(config.maxSize).toBe(150);
      expect(config.ttl).toBe(300000); // 5 minutos
      expect(config.includePaths).toContain('/api/players');
      expect(config.includePaths).toContain('/api/players/*');
      expect(config.includeMethods).toContain('GET');
      expect(config.enableLogging).toBe(true);
    });
  });

  describe('getActiveGamesConfig', () => {
    let config: MemoizationConfig;

    beforeEach(() => {
      config = UNOCacheConfig.getActiveGamesConfig();
    });

    it('deve retornar configuração válida para jogos ativos', () => {
      expect(config.maxSize).toBe(100);
      expect(config.ttl).toBe(120000); // 2 minutos
      expect(config.includePaths).toContain('/api/games');
      expect(config.includePaths).toContain('/api/games/*');
      expect(config.includeMethods).toContain('GET');
      expect(config.enableLogging).toBe(true);
    });

    it('deve ter TTL menor para dados que mudam frequentemente', () => {
      expect(config.ttl).toBeLessThan(300000); // TTL menor para jogos ativos
    });
  });

  describe('getScoresConfig', () => {
    let config: MemoizationConfig;

    beforeEach(() => {
      config = UNOCacheConfig.getScoresConfig();
    });

    it('deve retornar configuração válida para pontuações', () => {
      expect(config.maxSize).toBe(80);
      expect(config.ttl).toBe(600000); // 10 minutos
      expect(config.includePaths).toContain('/api/scores');
      expect(config.includePaths).toContain('/api/scores/*');
      expect(config.includeMethods).toContain('GET');
      expect(config.enableLogging).toBe(true);
    });
  });

  describe('getRulesConfig', () => {
    let config: MemoizationConfig;

    beforeEach(() => {
      config = UNOCacheConfig.getRulesConfig();
    });

    it('deve retornar configuração válida para regras', () => {
      expect(config.maxSize).toBe(50);
      expect(config.ttl).toBe(1800000); // 30 minutos
      expect(config.includePaths).toContain('/api/rules');
      expect(config.includePaths).toContain('/api/rules/*');
      expect(config.includeMethods).toContain('GET');
      expect(config.enableLogging).toBe(false);
    });

    it('deve ter TTL maior para dados que raramente mudam', () => {
      expect(config.ttl).toBeGreaterThan(900000); // TTL maior para regras
    });
  });

  describe('getStatsConfig', () => {
    let config: MemoizationConfig;

    beforeEach(() => {
      config = UNOCacheConfig.getStatsConfig();
    });

    it('deve retornar configuração válida para estatísticas', () => {
      expect(config.maxSize).toBe(60);
      expect(config.ttl).toBe(300000); // 5 minutos
      expect(config.includePaths).toContain('/api/stats');
      expect(config.includePaths).toContain('/api/stats/*');
      expect(config.includeMethods).toContain('GET');
      expect(config.enableLogging).toBe(true);
    });
  });

  describe('getDefaultConfig', () => {
    let config: MemoizationConfig;

    beforeEach(() => {
      config = UNOCacheConfig.getDefaultConfig();
    });

    it('deve retornar configuração padrão válida', () => {
      expect(config.maxSize).toBe(100);
      expect(config.ttl).toBe(300000); // 5 minutos
      expect(config.includePaths).toContain('/api/*');
      expect(config.includeMethods).toContain('GET');
      expect(config.enableLogging).toBe(false);
    });

    it('deve ter configuração equilibrada para uso geral', () => {
      expect(config.maxSize).toBeGreaterThan(50);
      expect(config.maxSize).toBeLessThan(200);
      expect(config.ttl).toBeGreaterThan(120000);
      expect(config.ttl).toBeLessThan(900000);
    });
  });

  describe('Validação de Configurações', () => {
    it('todas as configurações devem ter métodos GET incluídos', () => {
      const configs = [
        UNOCacheConfig.getCardsConfig(),
        UNOCacheConfig.getPlayersConfig(),
        UNOCacheConfig.getActiveGamesConfig(),
        UNOCacheConfig.getScoresConfig(),
        UNOCacheConfig.getRulesConfig(),
        UNOCacheConfig.getStatsConfig(),
        UNOCacheConfig.getDefaultConfig()
      ];

      configs.forEach(config => {
        expect(config.includeMethods).toContain('GET');
      });
    });

    it('todas as configurações devem ter caminhos válidos', () => {
      const configs = [
        UNOCacheConfig.getCardsConfig(),
        UNOCacheConfig.getPlayersConfig(),
        UNOCacheConfig.getActiveGamesConfig(),
        UNOCacheConfig.getScoresConfig(),
        UNOCacheConfig.getRulesConfig(),
        UNOCacheConfig.getStatsConfig(),
        UNOCacheConfig.getDefaultConfig()
      ];

      configs.forEach(config => {
        expect(config.includePaths).toBeDefined();
        expect(config.includePaths.length).toBeGreaterThan(0);
        expect(config.includePaths.every(path => typeof path === 'string')).toBe(true);
      });
    });
  });
});
