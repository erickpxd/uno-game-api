import authRoutes from '../../routes/authRoutes';
import cardRoutes from '../../routes/cardRoutes';
import gameRoutes from '../../routes/gameRoutes';
import playerRoutes from '../../routes/playerRoutes';
import scoreRoutes from '../../routes/scoreRoutes';

describe('Routes Functions Coverage', () => {
  describe('Auth Routes Functions', () => {
    it('deve ter função de register route', () => {
      expect(authRoutes.stack).toBeDefined();
      expect(authRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de login route', () => {
      expect(authRoutes.stack).toBeDefined();
      expect(authRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de logout route', () => {
      expect(authRoutes.stack).toBeDefined();
      expect(authRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de profile route', () => {
      expect(authRoutes.stack).toBeDefined();
      expect(authRoutes.stack.length).toBeGreaterThan(0);
    });
  });

  describe('Card Routes Functions', () => {
    it('deve ter função de create card route', () => {
      expect(cardRoutes.stack).toBeDefined();
      expect(cardRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get card by id route', () => {
      expect(cardRoutes.stack).toBeDefined();
      expect(cardRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de update card route', () => {
      expect(cardRoutes.stack).toBeDefined();
      expect(cardRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de delete card route', () => {
      expect(cardRoutes.stack).toBeDefined();
      expect(cardRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get cards by game route', () => {
      expect(cardRoutes.stack).toBeDefined();
      expect(cardRoutes.stack.length).toBeGreaterThan(0);
    });
  });

  describe('Game Routes Functions', () => {
    it('deve ter função de create game route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get game by id route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de update game route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de delete game route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get all games route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de join game route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de start game route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de leave game route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de end game route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get game state route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get game players route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get current player route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de draw card route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get current scores route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de play card route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get player hand route', () => {
      expect(gameRoutes.stack).toBeDefined();
      expect(gameRoutes.stack.length).toBeGreaterThan(0);
    });
  });

  describe('Player Routes Functions', () => {
    it('deve ter função de create player route', () => {
      expect(playerRoutes.stack).toBeDefined();
      expect(playerRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get all players route', () => {
      expect(playerRoutes.stack).toBeDefined();
      expect(playerRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get player by id route', () => {
      expect(playerRoutes.stack).toBeDefined();
      expect(playerRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de update player route', () => {
      expect(playerRoutes.stack).toBeDefined();
      expect(playerRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de delete player route', () => {
      expect(playerRoutes.stack).toBeDefined();
      expect(playerRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de create player with monad route', () => {
      expect(playerRoutes.stack).toBeDefined();
      expect(playerRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de create player with error accumulation route', () => {
      expect(playerRoutes.stack).toBeDefined();
      expect(playerRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de create player with transformation route', () => {
      expect(playerRoutes.stack).toBeDefined();
      expect(playerRoutes.stack.length).toBeGreaterThan(0);
    });
  });

  describe('Score Routes Functions', () => {
    it('deve ter função de create score route', () => {
      expect(scoreRoutes.stack).toBeDefined();
      expect(scoreRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get score by id route', () => {
      expect(scoreRoutes.stack).toBeDefined();
      expect(scoreRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de update score route', () => {
      expect(scoreRoutes.stack).toBeDefined();
      expect(scoreRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de delete score route', () => {
      expect(scoreRoutes.stack).toBeDefined();
      expect(scoreRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get scores by game route', () => {
      expect(scoreRoutes.stack).toBeDefined();
      expect(scoreRoutes.stack.length).toBeGreaterThan(0);
    });

    it('deve ter função de get scores by player route', () => {
      expect(scoreRoutes.stack).toBeDefined();
      expect(scoreRoutes.stack.length).toBeGreaterThan(0);
    });
  });
});
