import { errorHandler } from '../../middleware/errorHandler';
import { Request, Response, NextFunction } from 'express';

describe('Error Handler Middleware Tests', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  it('deve lidar com erro genérico', () => {
    const error = new Error('Erro de teste');

    errorHandler(
      error,
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockResponse.status).toHaveBeenCalledWith(500);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: 'Erro interno do servidor',
      errors: ['Erro de teste']
    });
  });

  it('deve lidar com erro sem mensagem', () => {
    const error = new Error();

    errorHandler(
      error,
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockResponse.status).toHaveBeenCalledWith(500);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: 'Erro interno do servidor',
      errors: ['']
    });
  });

  it('deve lidar com string como erro', () => {
    // Criar um objeto que simula uma string sendo passada como erro
    const error = { message: 'Erro em string' } as Error;

    errorHandler(
      error,
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockResponse.status).toHaveBeenCalledWith(500);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: 'Erro interno do servidor',
      errors: ['Erro em string']
    });
  });

  it('deve lidar com erro Prisma P2002 (dados duplicados)', () => {
    const error = new Error('P2002: Unique constraint failed');

    errorHandler(
      error,
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockResponse.status).toHaveBeenCalledWith(409);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: 'Conflito: dados duplicados',
      errors: ['P2002: Unique constraint failed']
    });
  });

  it('deve lidar com erro Prisma P2025 (recurso não encontrado)', () => {
    const error = new Error('P2025: Record not found');

    errorHandler(
      error,
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockResponse.status).toHaveBeenCalledWith(404);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: 'Recurso não encontrado',
      errors: ['P2025: Record not found']
    });
  });

  it('deve manter formato consistente de resposta', () => {
    const error = new Error('Consistência teste');

    errorHandler(
      error,
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    const response = (mockResponse.json as jest.Mock).mock.calls[0][0];
    
    expect(response).toHaveProperty('success', false);
    expect(response).toHaveProperty('data', null);
    expect(response).toHaveProperty('message', 'Erro interno do servidor');
    expect(response).toHaveProperty('errors');
    expect(Array.isArray(response.errors)).toBe(true);
  });
}); 