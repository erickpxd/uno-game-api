import { Request, Response, NextFunction } from 'express';
import { requestLogger } from '../../middleware/logger';

describe('Logger Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let consoleSpy: jest.SpyInstance;

  beforeEach(() => {
    mockRequest = {
      method: 'GET',
      url: '/api/test',
      get: jest.fn()
    };
    
    mockResponse = {};
    
    mockNext = jest.fn();
    
    // Mock console.log
    consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  describe('requestLogger', () => {
    it('deve logar requisição GET com User-Agent', () => {
      mockRequest.method = 'GET';
      mockRequest.url = '/api/users';
      (mockRequest.get as jest.Mock).mockReturnValue('Mozilla/5.0 Test Browser');

      requestLogger(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.get).toHaveBeenCalledWith('User-Agent');
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringMatching(/^\[.*\] GET \/api\/users - Mozilla\/5\.0 Test Browser$/)
      );
      expect(mockNext).toHaveBeenCalled();
    });

    it('deve logar requisição POST com User-Agent', () => {
      mockRequest.method = 'POST';
      mockRequest.url = '/api/games';
      (mockRequest.get as jest.Mock).mockReturnValue('PostmanRuntime/7.28.0');

      requestLogger(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.get).toHaveBeenCalledWith('User-Agent');
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringMatching(/^\[.*\] POST \/api\/games - PostmanRuntime\/7\.28\.0$/)
      );
      expect(mockNext).toHaveBeenCalled();
    });

    it('deve logar requisição PUT sem User-Agent', () => {
      mockRequest.method = 'PUT';
      mockRequest.url = '/api/players/123';
      (mockRequest.get as jest.Mock).mockReturnValue(undefined);

      requestLogger(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.get).toHaveBeenCalledWith('User-Agent');
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringMatching(/^\[.*\] PUT \/api\/players\/123 - $/)
      );
      expect(mockNext).toHaveBeenCalled();
    });

    it('deve logar requisição DELETE com User-Agent vazio', () => {
      mockRequest.method = 'DELETE';
      mockRequest.url = '/api/cards/456';
      (mockRequest.get as jest.Mock).mockReturnValue('');

      requestLogger(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.get).toHaveBeenCalledWith('User-Agent');
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringMatching(/^\[.*\] DELETE \/api\/cards\/456 - $/)
      );
      expect(mockNext).toHaveBeenCalled();
    });

    it('deve logar requisição PATCH com User-Agent null', () => {
      mockRequest.method = 'PATCH';
      mockRequest.url = '/api/scores/789';
      (mockRequest.get as jest.Mock).mockReturnValue(null);

      requestLogger(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.get).toHaveBeenCalledWith('User-Agent');
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringMatching(/^\[.*\] PATCH \/api\/scores\/789 - $/)
      );
      expect(mockNext).toHaveBeenCalled();
    });

    it('deve incluir timestamp no formato ISO', () => {
      const fixedDate = '2024-01-15T10:30:45.123Z';
      const dateSpy = jest.spyOn(Date.prototype, 'toISOString').mockReturnValue(fixedDate);

      mockRequest.method = 'GET';
      mockRequest.url = '/api/test';
      (mockRequest.get as jest.Mock).mockReturnValue('TestAgent');

      requestLogger(mockRequest as Request, mockResponse as Response, mockNext);

      expect(consoleSpy).toHaveBeenCalledWith(
        `[${fixedDate}] GET /api/test - TestAgent`
      );
      expect(mockNext).toHaveBeenCalled();

      dateSpy.mockRestore();
    });

    it('deve sempre chamar next() independente dos parâmetros', () => {
      mockRequest.method = 'OPTIONS';
      mockRequest.url = '/api/complex/path/with/params?query=test&limit=10';
      (mockRequest.get as jest.Mock).mockReturnValue('Complex/User-Agent/String 1.0');

      requestLogger(mockRequest as Request, mockResponse as Response, mockNext);

      expect(consoleSpy).toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it('deve tratar URLs com caracteres especiais', () => {
      mockRequest.method = 'GET';
      mockRequest.url = '/api/search?q=uno+game&category=card-games';
      (mockRequest.get as jest.Mock).mockReturnValue('SearchBot/1.0');

      requestLogger(mockRequest as Request, mockResponse as Response, mockNext);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringMatching(/^\[.*\] GET \/api\/search\?q=uno\+game&category=card-games - SearchBot\/1\.0$/)
      );
      expect(mockNext).toHaveBeenCalled();
    });

    it('deve logar múltiplas requisições sequenciais', () => {
      // Primeira requisição
      mockRequest.method = 'GET';
      mockRequest.url = '/api/games';
      (mockRequest.get as jest.Mock).mockReturnValue('Browser/1.0');

      requestLogger(mockRequest as Request, mockResponse as Response, mockNext);

      // Segunda requisição
      mockRequest.method = 'POST';
      mockRequest.url = '/api/players';
      (mockRequest.get as jest.Mock).mockReturnValue('Mobile/2.0');

      requestLogger(mockRequest as Request, mockResponse as Response, mockNext);

      expect(consoleSpy).toHaveBeenCalledTimes(2);
      expect(mockNext).toHaveBeenCalledTimes(2);
    });
  });
});
