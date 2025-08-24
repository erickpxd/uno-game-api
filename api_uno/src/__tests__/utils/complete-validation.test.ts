import { validatePlayer, validateGame, validateCard, validateScore } from '../../utils/validation';

describe('Complete Validation Tests', () => {
  describe('validateCard', () => {
    it('deve validar carta com dados corretos', () => {
      const validCard = {
        color: 'RED',
        value: 'FIVE',
        gameId: 'game123'
      };

      const result = validateCard(validCard);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('deve rejeitar cor ausente', () => {
      const invalidCard = {
        value: 'FIVE',
        gameId: 'game123'
      };

      const result = validateCard(invalidCard);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Cor é obrigatória e deve ser um dos valores: RED, BLUE, GREEN, YELLOW, WILD');
    });

    it('deve rejeitar cor não string', () => {
      const invalidCard = {
        color: 123,
        value: 'FIVE',
        gameId: 'game123'
      };

      const result = validateCard(invalidCard);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Cor é obrigatória e deve ser um dos valores: RED, BLUE, GREEN, YELLOW, WILD');
    });

    it('deve rejeitar valor ausente', () => {
      const invalidCard = {
        color: 'RED',
        gameId: 'game123'
      };

      const result = validateCard(invalidCard);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Valor é obrigatório e deve ser um dos valores válidos: ZERO, ONE, TWO, THREE, FOUR, FIVE, SIX, SEVEN, EIGHT, NINE, SKIP, REVERSE, DRAW_TWO, WILD, WILD_DRAW_FOUR');
    });

    it('deve rejeitar valor não string', () => {
      const invalidCard = {
        color: 'RED',
        value: 5,
        gameId: 'game123'
      };

      const result = validateCard(invalidCard);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Valor é obrigatório e deve ser um dos valores válidos: ZERO, ONE, TWO, THREE, FOUR, FIVE, SIX, SEVEN, EIGHT, NINE, SKIP, REVERSE, DRAW_TWO, WILD, WILD_DRAW_FOUR');
    });

    it('deve rejeitar gameId ausente', () => {
      const invalidCard = {
        color: 'RED',
        value: '5'
      };

      const result = validateCard(invalidCard);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('ID do jogo é obrigatório e deve ser uma string');
    });

    it('deve rejeitar gameId não string', () => {
      const invalidCard = {
        color: 'RED',
        value: 'FIVE',
        gameId: 123
      };

      const result = validateCard(invalidCard);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('ID do jogo é obrigatório e deve ser uma string');
    });

    it('deve rejeitar múltiplos campos inválidos', () => {
      const invalidCard = {
        color: 123,
        value: 5,
        gameId: null
      };

      const result = validateCard(invalidCard);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBe(3);
      expect(result.errors).toContain('Cor é obrigatória e deve ser um dos valores: RED, BLUE, GREEN, YELLOW, WILD');
      expect(result.errors).toContain('Valor é obrigatório e deve ser um dos valores válidos: ZERO, ONE, TWO, THREE, FOUR, FIVE, SIX, SEVEN, EIGHT, NINE, SKIP, REVERSE, DRAW_TWO, WILD, WILD_DRAW_FOUR');
      expect(result.errors).toContain('ID do jogo é obrigatório e deve ser uma string');
    });
  });

  describe('validateScore', () => {
    it('deve validar pontuação com dados corretos', () => {
      const validScore = {
        playerId: 'player123',
        gameId: 'game123',
        score: 100,
        position: 1
      };

      const result = validateScore(validScore);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('deve rejeitar playerId ausente', () => {
      const invalidScore = {
        gameId: 'game123',
        score: 100,
        position: 1
      };

      const result = validateScore(invalidScore);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('ID do jogador é obrigatório e deve ser uma string');
    });

    it('deve rejeitar playerId não string', () => {
      const invalidScore = {
        playerId: 123,
        gameId: 'game123',
        score: 100,
        position: 1
      };

      const result = validateScore(invalidScore);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('ID do jogador é obrigatório e deve ser uma string');
    });

    it('deve rejeitar gameId ausente', () => {
      const invalidScore = {
        playerId: 'player123',
        score: 100,
        position: 1
      };

      const result = validateScore(invalidScore);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('ID do jogo é obrigatório e deve ser uma string');
    });

    it('deve rejeitar gameId não string', () => {
      const invalidScore = {
        playerId: 'player123',
        gameId: 123,
        score: 100,
        position: 1
      };

      const result = validateScore(invalidScore);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('ID do jogo é obrigatório e deve ser uma string');
    });

    it('deve rejeitar score ausente', () => {
      const invalidScore = {
        playerId: 'player123',
        gameId: 'game123',
        position: 1
      };

      const result = validateScore(invalidScore);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Pontuação é obrigatória e deve ser um número');
    });

    it('deve rejeitar score não numérico', () => {
      const invalidScore = {
        playerId: 'player123',
        gameId: 'game123',
        score: 'cem',
        position: 1
      };

      const result = validateScore(invalidScore);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Pontuação é obrigatória e deve ser um número');
    });

    it('deve aceitar score zero', () => {
      const validScore = {
        playerId: 'player123',
        gameId: 'game123',
        score: 0,
        position: 1
      };

      const result = validateScore(validScore);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('deve rejeitar múltiplos campos inválidos', () => {
      const invalidScore = {
        playerId: 123,
        gameId: null,
        score: 'cem'
      };

      const result = validateScore(invalidScore);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBe(4);
      expect(result.errors).toContain('ID do jogador é obrigatório e deve ser uma string');
      expect(result.errors).toContain('ID do jogo é obrigatório e deve ser uma string');
      expect(result.errors).toContain('Pontuação é obrigatória e deve ser um número');
      expect(result.errors).toContain('Posição é obrigatória e deve ser um número');
    });
  });
}); 