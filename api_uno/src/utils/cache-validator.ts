import { Request } from 'express';
import { MemoizationConfig } from '../types/memoization';

export class CacheValidator {
  static shouldCache(req: Request, config: MemoizationConfig): boolean {
    // Verificar se o método HTTP está na lista de métodos permitidos
    if (!config.includeMethods.includes(req.method)) {
      return false;
    }

    // Verificar se o caminho está na lista de caminhos permitidos
    const pathMatches = config.includePaths.some(pattern => {
      // Suporte para padrões simples com wildcards
      if (pattern.includes('*')) {
        const regexPattern = pattern.replace(/\*/g, '.*');
        return new RegExp(`^${regexPattern}$`).test(req.path);
      }
      return req.path === pattern || req.path.startsWith(pattern);
    });

    if (!pathMatches) {
      return false;
    }

    // Verificar se é uma requisição GET (mais comum para cache)
    if (req.method === 'GET') {
      return true;
    }

    // Para outros métodos, verificar se o corpo está vazio (mais seguro para cache)
    if (req.method !== 'GET' && Object.keys(req.body).length === 0) {
      return true;
    }

    return false;
  }

  static isCacheableMethod(method: string): boolean {
    // Métodos seguros para cache
    const cacheableMethods = ['GET', 'HEAD'];
    return cacheableMethods.includes(method);
  }

  static isCacheablePath(path: string, includePaths: string[]): boolean {
    return includePaths.some(pattern => {
      if (pattern.includes('*')) {
        const regexPattern = pattern.replace(/\*/g, '.*');
        return new RegExp(`^${regexPattern}$`).test(path);
      }
      return path === pattern || path.startsWith(pattern);
    });
  }
}
