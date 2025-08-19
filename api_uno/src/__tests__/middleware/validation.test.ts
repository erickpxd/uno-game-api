import { Request, Response, NextFunction } from 'express';
import { validateContentType } from '../../middleware/validation';

describe('Validation Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {
      method: 'GET',
      is: jest.fn()
    };
    
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    
    mockNext = jest.fn();
  });

  describe('validateContentType', () => {
    it('deve chamar next() para métodos GET', () => {
      mockRequest.method = 'GET';

      validateContentType(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
    });

    it('deve chamar next() para métodos DELETE', () => {
      mockRequest.method = 'DELETE';

      validateContentType(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
    });

    it('deve chamar next() para método POST com Content-Type correto', () => {
      mockRequest.method = 'POST';
      (mockRequest.is as jest.Mock).mockReturnValue(true);

      validateContentType(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.is).toHaveBeenCalledWith('application/json');
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
    });

    it('deve chamar next() para método PUT com Content-Type correto', () => {
      mockRequest.method = 'PUT';
      (mockRequest.is as jest.Mock).mockReturnValue(true);

      validateContentType(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.is).toHaveBeenCalledWith('application/json');
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
    });

    it('deve retornar erro 400 para método POST com Content-Type inválido', () => {
      mockRequest.method = 'POST';
      (mockRequest.is as jest.Mock).mockReturnValue(false);

      validateContentType(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.is).toHaveBeenCalledWith('application/json');
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Content-Type deve ser application/json",
        errors: ["Header Content-Type inválido"]
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('deve retornar erro 400 para método PUT com Content-Type inválido', () => {
      mockRequest.method = 'PUT';
      (mockRequest.is as jest.Mock).mockReturnValue(false);

      validateContentType(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.is).toHaveBeenCalledWith('application/json');
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Content-Type deve ser application/json",
        errors: ["Header Content-Type inválido"]
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('deve retornar erro 400 para método POST sem Content-Type', () => {
      mockRequest.method = 'POST';
      (mockRequest.is as jest.Mock).mockReturnValue(null);

      validateContentType(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.is).toHaveBeenCalledWith('application/json');
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Content-Type deve ser application/json",
        errors: ["Header Content-Type inválido"]
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('deve retornar erro 400 para método PUT sem Content-Type', () => {
      mockRequest.method = 'PUT';
      (mockRequest.is as jest.Mock).mockReturnValue(undefined);

      validateContentType(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.is).toHaveBeenCalledWith('application/json');
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Content-Type deve ser application/json",
        errors: ["Header Content-Type inválido"]
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('deve tratar métodos PATCH como outros métodos (chamar next)', () => {
      mockRequest.method = 'PATCH';

      validateContentType(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
      expect(mockRequest.is).not.toHaveBeenCalled();
    });

    it('deve tratar métodos OPTIONS como outros métodos (chamar next)', () => {
      mockRequest.method = 'OPTIONS';

      validateContentType(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
      expect(mockRequest.is).not.toHaveBeenCalled();
    });
  });
});
