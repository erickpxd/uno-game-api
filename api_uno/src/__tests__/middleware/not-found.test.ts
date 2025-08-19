import { notFoundHandler } from '../../middleware/notFound';
import { Request, Response } from 'express';

describe('Not Found Handler Middleware Tests', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    mockRequest = {
      path: '/rota-inexistente',
      method: 'GET'
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  it('deve retornar 404 para rota não encontrada', () => {
    notFoundHandler(
      mockRequest as Request,
      mockResponse as Response
    );

    expect(mockResponse.status).toHaveBeenCalledWith(404);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: 'Rota GET /rota-inexistente não encontrada',
      errors: ['A rota solicitada não existe']
    });
  });

  it('deve manter formato consistente de resposta', () => {
    notFoundHandler(
      mockRequest as Request,
      mockResponse as Response
    );

    const response = (mockResponse.json as jest.Mock).mock.calls[0][0];
    
    expect(response).toHaveProperty('success', false);
    expect(response).toHaveProperty('data', null);
    expect(response).toHaveProperty('message');
    expect(response).toHaveProperty('errors');
    expect(Array.isArray(response.errors)).toBe(true);
  });

  it('deve funcionar independente do path', () => {
    // Criar novo mockRequest ao invés de modificar propriedade readonly
    const customMockRequest = {
      path: '/qualquer/rota/inexistente',
      method: 'GET'
    };

    notFoundHandler(
      customMockRequest as Request,
      mockResponse as Response
    );

    expect(mockResponse.status).toHaveBeenCalledWith(404);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: 'Rota GET /qualquer/rota/inexistente não encontrada',
      errors: ['A rota solicitada não existe']
    });
  });

  it('deve funcionar independente do método HTTP', () => {
    // Criar novo mockRequest ao invés de modificar propriedade readonly
    const customMockRequest = {
      path: '/rota-inexistente',
      method: 'POST'
    };

    notFoundHandler(
      customMockRequest as Request,
      mockResponse as Response
    );

    expect(mockResponse.status).toHaveBeenCalledWith(404);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: 'Rota POST /rota-inexistente não encontrada',
      errors: ['A rota solicitada não existe']
    });
  });
}); 