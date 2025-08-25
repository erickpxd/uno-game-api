import { MemoizationConfig } from '../types/memoization';

export class MemoizationConfigBuilder {
  private config: Partial<MemoizationConfig> = {};

  setMaxSize(maxSize: number): this {
    this.config.maxSize = maxSize;
    return this;
  }

  setTTL(ttl: number): this {
    this.config.ttl = ttl;
    return this;
  }

  includePaths(paths: string[]): this {
    this.config.includePaths = paths;
    return this;
  }

  includeMethods(methods: string[]): this {
    this.config.includeMethods = methods;
    return this;
  }

  enableLogging(enable: boolean = true): this {
    this.config.enableLogging = enable;
    return this;
  }

  setCleanupInterval(interval: number): this {
    this.config.cleanupInterval = interval;
    return this;
  }

  build(): MemoizationConfig {
    // Valores padrão se não especificados
    const defaultConfig: MemoizationConfig = {
      maxSize: 100,
      ttl: 300000, // 5 minutos em ms
      includePaths: ['/api/*'],
      includeMethods: ['GET'],
      enableLogging: false,
      cleanupInterval: 60000 // 1 minuto em ms
    };

    return { ...defaultConfig, ...this.config };
  }

  // Configurações pré-definidas para casos comuns
  static forCardsAPI(): MemoizationConfig {
    return new MemoizationConfigBuilder()
      .setMaxSize(200)
      .setTTL(600000) // 10 minutos
      .includePaths(['/api/cards/*', '/api/cards'])
      .includeMethods(['GET'])
      .enableLogging(true)
      .setCleanupInterval(300000) // 5 minutos
      .build();
  }

  static forPlayersAPI(): MemoizationConfig {
    return new MemoizationConfigBuilder()
      .setMaxSize(150)
      .setTTL(300000) // 5 minutos
      .includePaths(['/api/players/*', '/api/players'])
      .includeMethods(['GET'])
      .enableLogging(true)
      .setCleanupInterval(300000) // 5 minutos
      .build();
  }

  static forGameAPI(): MemoizationConfig {
    return new MemoizationConfigBuilder()
      .setMaxSize(100)
      .setTTL(120000) // 2 minutos (dados de jogo mudam frequentemente)
      .includePaths(['/api/games/*', '/api/games', '/api/game/*', '/api/game'])
      .includeMethods(['GET'])
      .enableLogging(true)
      .setCleanupInterval(120000) // 2 minutos
      .build();
  }
}
