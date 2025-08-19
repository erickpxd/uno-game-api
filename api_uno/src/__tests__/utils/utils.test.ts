import { formatResponse } from '../../utils/response';

describe('Utils Tests', () => {
  describe('formatResponse', () => {
    it('deve formatar resposta de sucesso com dados e mensagem', () => {
      const data = { test: 'data' };
      const message = 'Success';
      
      const result = formatResponse(true, data, message);
      
      expect(result).toHaveProperty('success', true);
      expect(result).toHaveProperty('data', data);
      expect(result).toHaveProperty('message', message);
    });

    it('deve formatar resposta de sucesso apenas com dados', () => {
      const data = { id: 1 };
      
      const result = formatResponse(true, data);
      
      expect(result).toHaveProperty('success', true);
      expect(result).toHaveProperty('data', data);
    });

    it('deve formatar resposta de erro', () => {
      const errorMessage = 'Erro de teste';
      
      const result = formatResponse(false, null, errorMessage);
      
      expect(result).toHaveProperty('success', false);
      expect(result).toHaveProperty('data', null);
      expect(result).toHaveProperty('message', errorMessage);
    });

    it('deve formatar resposta com errors array', () => {
      const errors = ['Erro 1', 'Erro 2'];
      
      const result = formatResponse(false, null, 'Falha', errors);
      
      expect(result).toHaveProperty('success', false);
      expect(result).toHaveProperty('errors', errors);
    });
  });
}); 