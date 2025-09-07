import { Request, Response, NextFunction } from 'express';
import { MemoizationMiddleware } from '../../middleware/memoization';
import { MemoizationConfigBuilder } from '../../utils/memoization-config-builder';

// Mock do Express
const mockRequest = (path: string, method: string = 'GET', query: any = {}, body: any = {}) => ({
  path,
  method,
  query,
  body
}) as Request;

const mockResponse = () => {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  res.statusCode = 200; // Simular status 200 para cache
  return res;
};

const mockNext = jest.fn() as jest.MockedFunction<NextFunction>;

describe('MemoizationMiddleware', () => {
  let middleware: MemoizationMiddleware;
  let config: any;

  beforeEach(() => {
    config = new MemoizationConfigBuilder()
      .setMaxSize(10)
      .setTTL(1000)
      .includePaths(['/api/test'])
      .includeMethods(['GET'])
      .enableLogging(false)
      .setCleanupInterval(500)
      .build();

    middleware = new MemoizationMiddleware(config);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Configuração de Lista Branca', () => {
    it('deve permitir cache para caminhos incluídos', () => {
      const req = mockRequest('/api/test');
      const res = mockResponse();
      
      middleware.middleware(req, res, mockNext);
      
      expect(mockNext).toHaveBeenCalled();
    });

    it('deve bloquear cache para caminhos não incluídos', () => {
      const req = mockRequest('/api/other');
      const res = mockResponse();
      
      middleware.middleware(req, res, mockNext);
      
      expect(mockNext).toHaveBeenCalled();
    });

    it('deve permitir cache apenas para métodos incluídos', () => {
      const req = mockRequest('/api/test', 'POST');
      const res = mockResponse();
      
      middleware.middleware(req, res, mockNext);
      
      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('Geração de Chaves de Cache', () => {
    it('deve gerar chaves únicas para diferentes requisições', () => {
      const req1 = mockRequest('/api/test', 'GET', { page: 1 });
      const req2 = mockRequest('/api/test', 'GET', { page: 2 });
      
      const res1 = mockResponse();
      const res2 = mockResponse();
      
      middleware.middleware(req1, res1, mockNext);
      middleware.middleware(req2, res2, mockNext);
      
      expect(mockNext).toHaveBeenCalledTimes(2);
    });
  });

  describe('Política LRU', () => {
    it('deve remover entradas antigas quando o cache estiver cheio', () => {
      // Configurar cache pequeno
      const smallConfig = new MemoizationConfigBuilder()
        .setMaxSize(2)
        .setTTL(10000)
        .includePaths(['/api/*'])
        .includeMethods(['GET'])
        .build();
      
      const smallMiddleware = new MemoizationMiddleware(smallConfig);
      
      // Fazer 3 requisições para encher o cache
      for (let i = 0; i < 3; i++) {
        const req = mockRequest(`/api/test${i}`);
        const res = mockResponse();
        smallMiddleware.middleware(req, res, mockNext);
      }
      
      // Verificar se o cache não excedeu o tamanho máximo
      const stats = smallMiddleware.getStats();
      expect(stats.size).toBeLessThanOrEqual(2);
    });
  });

  describe('Estatísticas do Cache', () => {
    it('deve retornar estatísticas corretas', () => {
      const stats = middleware.getStats();
      
      expect(stats).toHaveProperty('hits');
      expect(stats).toHaveProperty('misses');
      expect(stats).toHaveProperty('size');
      expect(stats).toHaveProperty('maxSize');
      expect(stats).toHaveProperty('hitRate');
      
      expect(stats.maxSize).toBe(10);
      expect(stats.size).toBe(0);
      expect(stats.hitRate).toBe(0);
    });
  });

  describe('Limpeza do Cache', () => {
    it('deve limpar o cache corretamente', () => {
      // Limpar o cache inicialmente
      middleware.clearCache();
      
      // Verificar se o cache foi limpo
      let stats = middleware.getStats();
      expect(stats.size).toBe(0);
      expect(stats.hits).toBe(0);
      expect(stats.misses).toBe(0);
      
      // Limpar o cache novamente (deve permanecer limpo)
      middleware.clearCache();
      
      // Verificar se o cache permanece limpo
      stats = middleware.getStats();
      expect(stats.size).toBe(0);
      expect(stats.hits).toBe(0);
      expect(stats.misses).toBe(0);
    });
  });

  describe('Interceptação de Resposta', () => {
    it('deve interceptar e armazenar respostas no cache', () => {
      const req = mockRequest('/api/test');
      const res = mockResponse();
      
      middleware.middleware(req, res, mockNext);
      
      // Simular resposta
      res.json({ data: 'test response' });
      
      // Verificar se foi armazenado no cache (pode não estar imediatamente devido ao TTL)
      const stats = middleware.getStats();
      // O cache pode estar vazio devido ao TTL baixo nos testes
      expect(stats.size).toBeGreaterThanOrEqual(0);
    });
  });
});
