// Testes simples para verificar se as rotas estão configuradas corretamente
import authRoutes from '../../routes/authRoutes';
import cardRoutes from '../../routes/cardRoutes';
import gameRoutes from '../../routes/gameRoutes';
import playerRoutes from '../../routes/playerRoutes';
import scoreRoutes from '../../routes/scoreRoutes';

describe('Routes Configuration', () => {
  describe('AuthRoutes', () => {
    it('deve ser uma função (Router)', () => {
      expect(typeof authRoutes).toBe('function');
      expect(authRoutes.stack).toBeDefined();
      expect(Array.isArray(authRoutes.stack)).toBe(true);
    });

    it('deve ter rotas configuradas', () => {
      expect(authRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve exportar o router corretamente', () => {
      expect(authRoutes).toBeDefined();
      expect(authRoutes.use).toBeDefined();
      expect(authRoutes.get).toBeDefined();
      expect(authRoutes.post).toBeDefined();
    });
  });

  describe('CardRoutes', () => {
    it('deve ser uma função (Router)', () => {
      expect(typeof cardRoutes).toBe('function');
      expect(cardRoutes.stack).toBeDefined();
      expect(Array.isArray(cardRoutes.stack)).toBe(true);
    });

    it('deve ter rotas configuradas', () => {
      expect(cardRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve exportar o router corretamente', () => {
      expect(cardRoutes).toBeDefined();
      expect(cardRoutes.use).toBeDefined();
      expect(cardRoutes.get).toBeDefined();
      expect(cardRoutes.post).toBeDefined();
    });
  });

  describe('GameRoutes', () => {
    it('deve ser uma função (Router)', () => {
      expect(typeof gameRoutes).toBe('function');
      expect(gameRoutes.stack).toBeDefined();
      expect(Array.isArray(gameRoutes.stack)).toBe(true);
    });

    it('deve ter rotas configuradas', () => {
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve exportar o router corretamente', () => {
      expect(gameRoutes).toBeDefined();
      expect(gameRoutes.use).toBeDefined();
      expect(gameRoutes.get).toBeDefined();
      expect(gameRoutes.post).toBeDefined();
    });
  });

  describe('PlayerRoutes', () => {
    it('deve ser uma função (Router)', () => {
      expect(typeof playerRoutes).toBe('function');
      expect(playerRoutes.stack).toBeDefined();
      expect(Array.isArray(playerRoutes.stack)).toBe(true);
    });

    it('deve ter rotas configuradas', () => {
      expect(playerRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve exportar o router corretamente', () => {
      expect(playerRoutes).toBeDefined();
      expect(playerRoutes.use).toBeDefined();
      expect(playerRoutes.get).toBeDefined();
      expect(playerRoutes.post).toBeDefined();
    });
  });

  describe('ScoreRoutes', () => {
    it('deve ser uma função (Router)', () => {
      expect(typeof scoreRoutes).toBe('function');
      expect(scoreRoutes.stack).toBeDefined();
      expect(Array.isArray(scoreRoutes.stack)).toBe(true);
    });

    it('deve ter rotas configuradas', () => {
      expect(scoreRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve exportar o router corretamente', () => {
      expect(scoreRoutes).toBeDefined();
      expect(scoreRoutes.use).toBeDefined();
      expect(scoreRoutes.get).toBeDefined();
      expect(scoreRoutes.post).toBeDefined();
    });
  });

  describe('Routes Integration', () => {
    it('deve ter todas as rotas principais definidas', () => {
      const routes = [authRoutes, cardRoutes, gameRoutes, playerRoutes, scoreRoutes];
      
      routes.forEach((route, index) => {
        expect(route).toBeDefined();
        expect(typeof route).toBe('function');
        expect(route.stack).toBeDefined();
        expect(route.stack.length).toBeGreaterThan(0);
      });
    });

    it('deve ter diferentes números de rotas em cada router', () => {
      // Cada router deve ter pelo menos uma rota
      expect(authRoutes.stack.length).toBeGreaterThanOrEqual(1);
      expect(cardRoutes.stack.length).toBeGreaterThanOrEqual(1);
      expect(gameRoutes.stack.length).toBeGreaterThanOrEqual(1);
      expect(playerRoutes.stack.length).toBeGreaterThanOrEqual(1);
      expect(scoreRoutes.stack.length).toBeGreaterThanOrEqual(1);
    });

    it('deve ter métodos HTTP disponíveis em todos os routers', () => {
      const routes = [authRoutes, cardRoutes, gameRoutes, playerRoutes, scoreRoutes];
      
      routes.forEach(route => {
        expect(route.get).toBeDefined();
        expect(route.post).toBeDefined();
        expect(route.put).toBeDefined();
        expect(route.delete).toBeDefined();
        expect(route.use).toBeDefined();
      });
    });
  });
});
