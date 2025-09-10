import { MemoizationConfig } from '../types/memoization';
import { MemoizationConfigBuilder } from '../utils/memoization-config-builder';

export class UNOCacheConfig {
  // Configuração para API de cartas (dados estáticos, cache por mais tempo)
  static getCardsConfig(): MemoizationConfig {
    return new MemoizationConfigBuilder()
      .setMaxSize(200)
      .setTTL(900000) // 15 minutos
      .includePaths(['/api/cards', '/api/cards/*'])
      .includeMethods(['GET'])
      .enableLogging(true)
      .setCleanupInterval(300000) // 5 minutos
      .build();
  }

  // Configuração para API de jogadores (dados semi-estáticos)
  static getPlayersConfig(): MemoizationConfig {
    return new MemoizationConfigBuilder()
      .setMaxSize(150)
      .setTTL(300000) // 5 minutos
      .includePaths(['/api/players', '/api/players/*', '/api/player/*'])
      .includeMethods(['GET'])
      .enableLogging(true)
      .setCleanupInterval(180000) // 3 minutos
      .build();
  }

  // Configuração para jogos ativos (dados que mudam frequentemente)
  static getActiveGamesConfig(): MemoizationConfig {
    return new MemoizationConfigBuilder()
      .setMaxSize(100)
      .setTTL(120000) // 2 minutos
      .includePaths(['/api/games', '/api/games/*', '/api/game/*'])
      .includeMethods(['GET'])
      .enableLogging(true)
      .setCleanupInterval(120000) // 2 minutos
      .build();
  }

  // Configuração para pontuações e rankings
  static getScoresConfig(): MemoizationConfig {
    return new MemoizationConfigBuilder()
      .setMaxSize(80)
      .setTTL(600000) // 10 minutos
      .includePaths(['/api/scores', '/api/scores/*', '/api/rankings', '/api/rankings/*'])
      .includeMethods(['GET'])
      .enableLogging(true)
      .setCleanupInterval(300000) // 5 minutos
      .build();
  }

  // Configuração para regras e configurações do jogo
  static getRulesConfig(): MemoizationConfig {
    return new MemoizationConfigBuilder()
      .setMaxSize(50)
      .setTTL(1800000) // 30 minutos (regras raramente mudam)
      .includePaths(['/api/rules', '/api/rules/*', '/api/config', '/api/config/*'])
      .includeMethods(['GET'])
      .enableLogging(false)
      .setCleanupInterval(600000) // 10 minutos
      .build();
  }

  // Configuração para estatísticas gerais
  static getStatsConfig(): MemoizationConfig {
    return new MemoizationConfigBuilder()
      .setMaxSize(60)
      .setTTL(300000) // 5 minutos
      .includePaths(['/api/stats', '/api/stats/*', '/api/analytics', '/api/analytics/*'])
      .includeMethods(['GET'])
      .enableLogging(true)
      .setCleanupInterval(180000) // 3 minutos
      .build();
  }

  // Configuração padrão para todas as APIs
  static getDefaultConfig(): MemoizationConfig {
    return new MemoizationConfigBuilder()
      .setMaxSize(100)
      .setTTL(300000) // 5 minutos
      .includePaths(['/api/*', '/profile'])
      .includeMethods(['GET'])
      .enableLogging(false)
      .setCleanupInterval(180000) // 3 minutos
      .build();
  }
}
