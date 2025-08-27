import { Request, Response, NextFunction } from 'express';
import { CacheManager } from '../utils/cache-manager';
import { CacheKeyGenerator } from '../utils/cache-key-generator';
import { CacheValidator } from '../utils/cache-validator';
import { MemoizationConfig } from '../types/memoization';

export class MemoizationMiddleware {
  private cacheManager: CacheManager;
  private config: MemoizationConfig;

  constructor(config: MemoizationConfig) {
    this.config = config;
    this.cacheManager = new CacheManager(config);
  }

  middleware = (req: Request, res: Response, next: NextFunction): void => {
    // Verificar se deve pular o cache
    if (this.shouldSkipCache(req)) {
      next();
      return;
    }

    // Gerar chave única para o cache
    const cacheKey = CacheKeyGenerator.generateKey(req);

    // Verificar se existe no cache
    if (this.cacheManager.has(cacheKey)) {
      const cachedResponse = this.cacheManager.get(cacheKey);
      if (cachedResponse) {
        if (this.config.enableLogging) {
          console.log(`[Cache] Hit para: ${cacheKey}`);
        }
        res.setHeader("Content-Type", 'application/json; charset=utf-8')
        res.send(cachedResponse);
        return;
      }
    }

    if (this.config.enableLogging) {
      console.log(`[Cache] Miss para: ${cacheKey}`);
    }

    // Interceptar a resposta para armazenar no cache
    this.interceptResponse(req, res, cacheKey);
    next();
  };

  private interceptResponse(req: Request, res: Response, cacheKey: string): void {
    const originalSend = res.send;
    const originalJson = res.json;
    const self = this;

    // Interceptar método send
    res.send = function(this: Response, body: any): Response {
      if (res.statusCode === 200) {
        console.log('trying to set cache from send')
        self.cacheManager.set(cacheKey, body);
      }
      return originalSend.call(this, body);
    };

    // Interceptar método json
    res.json = function(this: Response, body: any): Response {
      if (res.statusCode === 200) {
        console.log('trying to set cache from json')
        self.cacheManager.set(cacheKey, body);
      }
      return originalJson.call(this, body);
    };
  }

  private shouldSkipCache(req: Request): boolean {
    return !CacheValidator.shouldCache(req, this.config);
  }

  // Métodos para gerenciamento do cache (para testes e rotas de admin)
  public getStats() {
    return this.cacheManager.getStats();
  }

  public clearCache() {
    this.cacheManager.clear();
  }
}
