// Testes para tipos e estruturas de dados
describe('Types Tests', () => {
  describe('Player Type', () => {
    it('deve criar objeto de jogador válido', () => {
      const player = {
        id: '1',
        name: 'João',
        age: 25,
        email: 'joao@email.com',
        username: 'joao123',
        password: 'senha123',
        createdAt: new Date()
      };

      expect(player).toHaveProperty('id');
      expect(player).toHaveProperty('name');
      expect(player).toHaveProperty('age');
      expect(player).toHaveProperty('email');
      expect(typeof player.id).toBe('string');
      expect(typeof player.name).toBe('string');
      expect(typeof player.age).toBe('number');
    });
  });

  describe('Game Type', () => {
    it('deve criar objeto de jogo válido', () => {
      const game = {
        id: '1',
        title: 'Jogo UNO',
        status: 'WAITING',
        maxPlayers: 4,
        currentPlayers: 2,
        createdAt: new Date()
      };

      expect(game).toHaveProperty('id');
      expect(game).toHaveProperty('title');
      expect(game).toHaveProperty('status');
      expect(game).toHaveProperty('maxPlayers');
      expect(typeof game.maxPlayers).toBe('number');
      expect(game.maxPlayers).toBeGreaterThan(0);
    });
  });

  describe('Card Type', () => {
    it('deve criar objeto de carta válido', () => {
      const card = {
        id: '1',
        color: 'red',
        value: '5',
        type: 'NUMBER',
        gameId: 'game1',
        createdAt: new Date()
      };

      expect(card).toHaveProperty('id');
      expect(card).toHaveProperty('color');
      expect(card).toHaveProperty('value');
      expect(card).toHaveProperty('type');
      expect(card).toHaveProperty('gameId');
      expect(['red', 'blue', 'green', 'yellow', 'wild']).toContain(card.color);
    });
  });

  describe('Score Type', () => {
    it('deve criar objeto de pontuação válido', () => {
      const score = {
        id: '1',
        playerId: 'player1',
        gameId: 'game1',
        score: 100,
        position: 1,
        timestamp: new Date()
      };

      expect(score).toHaveProperty('id');
      expect(score).toHaveProperty('playerId');
      expect(score).toHaveProperty('gameId');
      expect(score).toHaveProperty('score');
      expect(score).toHaveProperty('position');
      expect(typeof score.score).toBe('number');
      expect(score.score).toBeGreaterThanOrEqual(0);
    });
  });

  describe('API Response Type', () => {
    it('deve criar resposta de API válida', () => {
      const response = {
        success: true,
        data: { test: 'data' },
        message: 'Operação realizada com sucesso',
        errors: []
      };

      expect(response).toHaveProperty('success');
      expect(response).toHaveProperty('data');
      expect(response).toHaveProperty('message');
      expect(response).toHaveProperty('errors');
      expect(typeof response.success).toBe('boolean');
      expect(Array.isArray(response.errors)).toBe(true);
    });
  });
}); 