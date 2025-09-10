import { GameRepository } from '../../repositories/gameRepository';
import { prisma } from '../../database/client';

// Mock Prisma with proper typing
jest.mock('../../database/client', () => ({
  prisma: {
    game: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    card: {
      createMany: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(), // Adicionado findFirst
      findUnique: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    gameState: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      upsert: jest.fn(),
    },
    score: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
    playedCard: {
      create: jest.fn(),
    },
    gameMove: {
      create: jest.fn(),
    },
  },
}));

describe('GameRepository', () => {
  let gameRepository: GameRepository;
  const mockPrisma = prisma as any;

  beforeEach(() => {
    gameRepository = new GameRepository();
    jest.clearAllMocks();
  });

  describe('drawCard', () => {
    it('should draw card successfully', async () => {
      const gameId = 'game-123';
      const playerId = 'player-1';
      
      // Mock do jogo ativo
      mockPrisma.game.findUnique.mockResolvedValue({
        id: gameId,
        status: 'ACTIVE',
        currentTurn: 0,
        scores: [
          { playerId: 'player-1', position: 0 },
          { playerId: 'player-2', position: 1 }
        ]
      });
      
      // Mock de cartas no deck
      mockPrisma.card.findMany.mockResolvedValue([
        { id: 'card-1', color: 'RED', value: 'ONE' },
      ]);
      
      // Mock da primeira carta do deck
      mockPrisma.card.findFirst.mockResolvedValue({
        id: 'card-1',
        color: 'RED',
        value: 'ONE',
      });
      
      // Mock da carta atualizada
      mockPrisma.card.update.mockResolvedValue({
        id: 'card-1',
        color: 'RED',
        value: 'ONE',
        playerId: 'player-1',
        position: 'HAND',
      });

      // Mock do gameState update
      mockPrisma.gameState.update.mockResolvedValue({});

      const result = await gameRepository.drawCard(gameId, playerId);

      expect(result).toBeDefined();
      expect(result.id).toBe('card-1');
      expect(mockPrisma.card.update).toHaveBeenCalledWith({
        where: { id: 'card-1' },
        data: {
          playerId,
          position: 'HAND',
        },
      });
    });

    it('should throw error when no cards available', async () => {
      const gameId = 'game-123';
      const playerId = 'player-1';
      
      // Mock do jogo ativo
      mockPrisma.game.findUnique.mockResolvedValue({
        id: gameId,
        status: 'ACTIVE',
        currentTurn: 0,
        scores: [
          { playerId: 'player-1', position: 0 },
          { playerId: 'player-2', position: 1 }
        ]
      });
      
      // Mock de deck vazio
      mockPrisma.card.findMany.mockResolvedValue([]);
      mockPrisma.card.findFirst.mockResolvedValue(null);

      await expect(gameRepository.drawCard(gameId, playerId))
        .rejects.toThrow('Não há cartas disponíveis para comprar');
    });
  });

  describe('playCard', () => {
    it('should play card successfully with matching color', async () => {
      const gameId = 'game-123';
      const playerId = 'player-1';
      const cardId = 'card-1';
      
      const mockCard = {
        id: 'card-1',
        color: 'RED',
        value: 'ONE',
        playerId: 'player-1',
        gameId: 'game-123',
        position: 'HAND',
      };
      
      const mockGame = {
        id: 'game-123',
        status: 'ACTIVE',
        currentTurn: 0,
        topCardId: 'card-top',
        scores: [
          { playerId: 'player-1', position: 0 },
          { playerId: 'player-2', position: 1 }
        ]
      };
      
      mockPrisma.card.findFirst.mockResolvedValue(mockCard);
      mockPrisma.game.findUnique.mockResolvedValue(mockGame);
      mockPrisma.card.update.mockResolvedValue({
        ...mockCard,
        position: 'DISCARD',
        playerId: null,
      });
      mockPrisma.game.update.mockResolvedValue({
        ...mockGame,
        topCardId: 'card-1',
      });
      mockPrisma.playedCard.create.mockResolvedValue({});
      mockPrisma.gameState.update.mockResolvedValue({});

      const result = await gameRepository.playCard(gameId, playerId, cardId);

      expect(result.message).toBe('Carta jogada com sucesso');
      expect(result.playedCard).toBeDefined();
    });

    it('should play card successfully with matching value', async () => {
      const gameId = 'game-123';
      const playerId = 'player-1';
      const cardId = 'card-1';
      
      const mockCard = {
        id: 'card-1',
        color: 'BLUE',
        value: 'TWO',
        playerId: 'player-1',
        gameId: 'game-123',
        position: 'HAND',
      };
      
      const mockGame = {
        id: 'game-123',
        status: 'ACTIVE',
        currentTurn: 0,
        topCardId: 'card-top',
        scores: [
          { playerId: 'player-1', position: 0 },
          { playerId: 'player-2', position: 1 }
        ]
      };
      
      mockPrisma.card.findFirst.mockResolvedValue(mockCard);
      mockPrisma.game.findUnique.mockResolvedValue(mockGame);
      mockPrisma.card.update.mockResolvedValue({
        ...mockCard,
        position: 'DISCARD',
        playerId: null,
      });
      mockPrisma.game.update.mockResolvedValue({
        ...mockGame,
        topCardId: 'card-1',
      });
      mockPrisma.playedCard.create.mockResolvedValue({});
      mockPrisma.gameState.update.mockResolvedValue({});

      const result = await gameRepository.playCard(gameId, playerId, cardId);

      expect(result.message).toBe('Carta jogada com sucesso');
      expect(result.playedCard).toBeDefined();
    });

    it('should throw error for invalid card play', async () => {
      const gameId = 'game-123';
      const playerId = 'player-1';
      const cardId = 'card-1';
      
      // Carta não encontrada na mão do jogador
      mockPrisma.card.findFirst.mockResolvedValue(null);

      await expect(gameRepository.playCard(gameId, playerId, cardId))
        .rejects.toThrow('Carta não encontrada na mão do jogador');
    });

    it('should throw error when card not found', async () => {
      const gameId = 'game-123';
      const playerId = 'player-1';
      const cardId = 'card-1';
      
      mockPrisma.card.findFirst.mockResolvedValue(null);

      await expect(gameRepository.playCard(gameId, playerId, cardId))
        .rejects.toThrow('Carta não encontrada na mão do jogador');
    });

    it('should throw error when card not owned by player', async () => {
      const gameId = 'game-123';
      const playerId = 'player-1';
      const cardId = 'card-1';
      
      const mockCard = {
        id: 'card-1',
        color: 'RED',
        value: 'ONE',
        playerId: 'player-2', // Different player
        gameId: 'game-123',
        position: 'HAND',
      };
      
      // Como a busca é feita com playerId específico, retornará null se não pertencer ao jogador
      mockPrisma.card.findFirst.mockResolvedValue(null);

      await expect(gameRepository.playCard(gameId, playerId, cardId))
        .rejects.toThrow('Carta não encontrada na mão do jogador');
    });
  });

  describe('getPlayerHand', () => {
    it('should return player hand', async () => {
      const gameId = 'game-123';
      const playerId = 'player-1';
      
      const mockCards = [
        { id: 'card-1', color: 'RED', value: 'ONE' },
        { id: 'card-2', color: 'BLUE', value: 'TWO' },
      ];
      
      mockPrisma.card.findMany.mockResolvedValue(mockCards);

      const result = await gameRepository.getPlayerHand(gameId, playerId);

      expect(result).toEqual(mockCards);
      expect(mockPrisma.card.findMany).toHaveBeenCalledWith({
        where: {
          gameId,
          playerId,
          position: 'HAND',
        },
        orderBy: { createdAt: 'asc' },
      });
    });
  });

  describe('getCurrentScores', () => {
    it('should return current scores', async () => {
      const gameId = 'game-123';
      
      const mockScores = [
        { 
          playerId: 'player-1', 
          score: 100, 
          position: 0,
          player: { name: 'Player 1' } 
        },
        { 
          playerId: 'player-2', 
          score: 80, 
          position: 1,
          player: { name: 'Player 2' } 
        },
      ];
      
      mockPrisma.score.findMany.mockResolvedValue(mockScores);

      const result = await gameRepository.getCurrentScores(gameId);

      // Verificar o formato retornado pela implementação real
      expect(result).toEqual([
        {
          playerId: 'player-1',
          playerName: 'Player 1',
          score: 100,
          position: 0,
        },
        {
          playerId: 'player-2',
          playerName: 'Player 2',
          score: 80,
          position: 1,
        }
      ]);
      expect(mockPrisma.score.findMany).toHaveBeenCalledWith({
        where: { gameId },
        include: { player: true },
        orderBy: { score: 'desc' },
      });
    });
  });

  describe('checkGameEnd', () => {
    it('should detect game end when player has no cards', async () => {
      const gameId = 'game-123';
      
      // Mock de cartas na mão (vazio indica que algum jogador não tem cartas)
      mockPrisma.card.findMany.mockResolvedValue([]);
      
      // Mock dos jogadores no jogo
      mockPrisma.score.findMany.mockResolvedValue([
        { playerId: 'player-1' },
        { playerId: 'player-2' }
      ]);

      const result = await gameRepository.checkGameEnd(gameId);

      expect(result.gameEnded).toBe(true);
    });

    it('should continue game when all players have cards', async () => {
      const gameId = 'game-123';
      
      // Mock de cartas na mão dos jogadores
      mockPrisma.card.findMany.mockResolvedValue([
        { id: 'card-1', playerId: 'player-1' },
        { id: 'card-2', playerId: 'player-2' }
      ]);
      
      // Mock dos jogadores no jogo
      mockPrisma.score.findMany.mockResolvedValue([
        { playerId: 'player-1' },
        { playerId: 'player-2' }
      ]);

      const result = await gameRepository.checkGameEnd(gameId);

      expect(result.gameEnded).toBe(false);
    });
  });

  describe('getGameState', () => {
    it('should return game with current state', async () => {
      const gameId = 'game-123';
      
      const mockGame = {
        id: 'game-123',
        status: 'ACTIVE',
        scores: [
          { playerId: 'player-1', player: { name: 'Player 1' } },
          { playerId: 'player-2', player: { name: 'Player 2' } },
        ],
        cards: [
          { id: 'card-top', color: 'RED', value: 'TWO' }
        ],
        gameStates: [
          { playerId: 'player-1', player: { name: 'Player 1' } },
          { playerId: 'player-2', player: { name: 'Player 2' } },
        ]
      };
      
      mockPrisma.game.findUnique.mockResolvedValue(mockGame);

      const result = await gameRepository.getGameState(gameId);

      expect(result.game).toEqual(mockGame);
      expect(result.playerCount).toBe(2);
      expect(result.isActive).toBe(true);
      expect(result.isWaiting).toBe(false);
      expect(result.isFinished).toBe(false);
      expect(mockPrisma.game.findUnique).toHaveBeenCalledWith({
        where: { id: gameId },
        include: {
          scores: {
            include: { player: true },
          },
          cards: {
            where: { position: "DISCARD" },
            orderBy: { createdAt: "desc" },
            take: 1,
          },
          gameStates: {
            include: { player: true },
          },
        },
      });
    });
  });
});