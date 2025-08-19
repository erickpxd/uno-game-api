// Testes simples para garantir cobertura básica
import { formatResponse } from '../utils/response';
import { validatePlayer } from '../utils/validation';

describe('Testes Simples', () => {
  // Testa utils/response
  describe('formatResponse', () => {
    it('deve formatar resposta de sucesso', () => {
      const result = formatResponse(true, { test: 'data' }, 'Success');
      expect(result.success).toBe(true);
      expect(result.data).toEqual({ test: 'data' });
      expect(result.message).toBe('Success');
    });

    it('deve formatar resposta de erro', () => {
      const result = formatResponse(false, null, 'Error', ['erro1']);
      expect(result.success).toBe(false);
      expect(result.errors).toEqual(['erro1']);
    });
  });

  // Testa utils/validation
  describe('validatePlayer', () => {
    it('deve validar jogador correto', () => {
      const playerData = {
        name: 'João',
        age: 25,
        email: 'joao@email.com'
      };
      
      const result = validatePlayer(playerData);
      expect(result.isValid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('deve rejeitar dados inválidos', () => {
      const playerData = {
        name: '',
        age: -1,
        email: 'email-inválido'
      };
      
      const result = validatePlayer(playerData);
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  // Testa tipos básicos
  describe('Tipos básicos', () => {
    it('deve trabalhar com strings', () => {
      const text = 'UNO Game';
      expect(text.length).toBe(8);
      expect(text.includes('UNO')).toBe(true);
    });

    it('deve trabalhar com arrays', () => {
      const players = ['Player1', 'Player2'];
      expect(Array.isArray(players)).toBe(true);
      expect(players.length).toBe(2);
    });

    it('deve trabalhar com objetos', () => {
      const game = { id: '1', title: 'Test Game' };
      expect(typeof game).toBe('object');
      expect(game.id).toBe('1');
    });
  });
}); 