import { Request } from 'express';
import * as crypto from 'crypto';

export class CacheKeyGenerator {
  static generateKey(req: Request): string {
    const method = req.method;
    const path = req.path;
    const query = JSON.stringify(req.query);
    const body = JSON.stringify(req.body);
    
    // Criar string única combinando todos os elementos
    const keyString = `${method}:${path}:${query}:${body}`;
    
    // Gerar hash MD5 para criar chave única e compacta
    return crypto.createHash('md5').update(keyString).digest('hex');
  }

  static generateKeyFromParams(method: string, path: string, query: any = {}, body: any = {}): string {
    const queryStr = JSON.stringify(query);
    const bodyStr = JSON.stringify(body);
    
    const keyString = `${method}:${path}:${queryStr}:${bodyStr}`;
    return crypto.createHash('md5').update(keyString).digest('hex');
  }
}
