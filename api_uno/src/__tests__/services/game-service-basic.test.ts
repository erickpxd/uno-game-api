import { GameService } from '../../services/gameService';
import { GameRepository } from '../../repositories';

// Mock do GameRepository
jest.mock('../../repositories');
const MockGameRepository = GameRepository as jest.MockedClass<typeof GameRepository>;

describe('GameService - Basic Tests', () => {
  let gameService: GameService;
  let mockGameRepository: jest.Mocked<GameRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mock
    mockGameRepository = new MockGameRepository() as jest.Mocked<GameRepository>;
    
    // Mock the constructor calls
    MockGameRepository.mockImplementation(() => mockGameRepository);
    
    gameService = new GameService();
  });

  describe('createGame', () => {
    it('deve criar um jogo com sucesso', async () => {
      const gameData = {
        title: 'Test Game',
        status: 'WAITING' as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: 'CLOCKWISE' as const,
        updatedAt: new Date()
      };

      const createdGame = {
        id: 'game123',
        ...gameData,
        topCardId: null,
        createdAt: new Date()
      };

      mockGameRepository.create.mockResolvedValue(createdGame);

      const result = await gameService.createGame(gameData);

      expect(mockGameRepository.create).toHaveBeenCalledWith(gameData);
      expect(result).toEqual(createdGame);
    });

    it('deve propagar erro do repository', async () => {
      const gameData = {
        title: 'Test Game',
        status: 'WAITING' as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: 'CLOCKWISE' as const,
        updatedAt: new Date()
      };

      mockGameRepository.create.mockRejectedValue(new Error('Database error'));

      await expect(gameService.createGame(gameData)).rejects.toThrow('Database error');

      expect(mockGameRepository.create).toHaveBeenCalledWith(gameData);
    });
  });

  describe('getGameById', () => {
    it('deve retornar jogo quando encontrado', async () => {
      const gameId = 'game123';
      const game = {
        id: gameId,
        title: 'Test Game',
        status: 'ACTIVE' as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: 'CLOCKWISE' as const,
        topCardId: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockGameRepository.findById.mockResolvedValue(game);

      const result = await gameService.getGameById(gameId);

      expect(mockGameRepository.findById).toHaveBeenCalledWith(gameId);
      expect(result).toEqual(game);
    });

    it('deve retornar null quando jogo não encontrado', async () => {
      const gameId = 'nonexistent-game';

      mockGameRepository.findById.mockResolvedValue(null);

      const result = await gameService.getGameById(gameId);

      expect(mockGameRepository.findById).toHaveBeenCalledWith(gameId);
      expect(result).toBeNull();
    });

    it('deve propagar erro do repository', async () => {
      const gameId = 'game123';

      mockGameRepository.findById.mockRejectedValue(new Error('Database error'));

      await expect(gameService.getGameById(gameId)).rejects.toThrow('Database error');

      expect(mockGameRepository.findById).toHaveBeenCalledWith(gameId);
    });
  });

  describe('updateGame', () => {
    it('deve atualizar jogo com sucesso', async () => {
      const gameId = 'game123';
      const updateData = {
        title: 'Updated Game',
        status: 'ACTIVE' as const,
        maxPlayers: 6,
        currentTurn: 1,
        direction: 'COUNTER_CLOCKWISE' as const,
        updatedAt: new Date()
      };

      const updatedGame = {
        id: gameId,
        ...updateData,
        topCardId: null,
        createdAt: new Date()
      };

      mockGameRepository.update.mockResolvedValue(updatedGame);

      const result = await gameService.updateGame(gameId, updateData);

      expect(mockGameRepository.update).toHaveBeenCalledWith(gameId, updateData);
      expect(result).toEqual(updatedGame);
    });

    it('deve propagar erro do repository', async () => {
      const gameId = 'game123';
      const updateData = {
        title: 'Updated Game',
        status: 'ACTIVE' as const,
        maxPlayers: 6,
        currentTurn: 1,
        direction: 'COUNTER_CLOCKWISE' as const,
        updatedAt: new Date()
      };

      mockGameRepository.update.mockRejectedValue(new Error('Game not found'));

      await expect(gameService.updateGame(gameId, updateData)).rejects.toThrow('Game not found');

      expect(mockGameRepository.update).toHaveBeenCalledWith(gameId, updateData);
    });
  });

  describe('deleteGame', () => {
    it('deve deletar jogo com sucesso', async () => {
      const gameId = 'game123';

      mockGameRepository.delete.mockResolvedValue();

      await gameService.deleteGame(gameId);

      expect(mockGameRepository.delete).toHaveBeenCalledWith(gameId);
    });

    it('deve propagar erro do repository', async () => {
      const gameId = 'game123';

      mockGameRepository.delete.mockRejectedValue(new Error('Game not found'));

      await expect(gameService.deleteGame(gameId)).rejects.toThrow('Game not found');

      expect(mockGameRepository.delete).toHaveBeenCalledWith(gameId);
    });
  });

  describe('getAllGames', () => {
    it('deve retornar todos os jogos', async () => {
      const games = [
        {
          id: 'game1',
          title: 'Game 1',
          status: 'WAITING' as const,
          maxPlayers: 4,
          currentTurn: 0,
          direction: 'CLOCKWISE' as const,
          topCardId: null,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'game2',
          title: 'Game 2',
          status: 'ACTIVE' as const,
          maxPlayers: 4,
          currentTurn: 1,
          direction: 'CLOCKWISE' as const,
          topCardId: null,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockGameRepository.findAll.mockResolvedValue(games);

      const result = await gameService.getAllGames();

      expect(mockGameRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(games);
    });

    it('deve retornar array vazio quando não há jogos', async () => {
      mockGameRepository.findAll.mockResolvedValue([]);

      const result = await gameService.getAllGames();

      expect(mockGameRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual([]);
    });

    it('deve propagar erro do repository', async () => {
      mockGameRepository.findAll.mockRejectedValue(new Error('Database error'));

      await expect(gameService.getAllGames()).rejects.toThrow('Database error');

      expect(mockGameRepository.findAll).toHaveBeenCalled();
    });
  });

  // Testes básicos para métodos que chamam o repository
  describe('UNO Game Methods', () => {
    it('deve chamar joinGame no repository', async () => {
      const gameId = 'game123';
      const playerId = 'player123';
      const mockResult = { success: true };

      mockGameRepository.joinGame.mockResolvedValue(mockResult as any);

      const result = await gameService.joinGame(gameId, playerId);

      expect(mockGameRepository.joinGame).toHaveBeenCalledWith(gameId, playerId);
      expect(result).toBe(mockResult);
    });

    it('deve chamar startGame no repository', async () => {
      const gameId = 'game123';
      const mockResult = { success: true };

      mockGameRepository.startGame.mockResolvedValue(mockResult as any);

      const result = await gameService.startGame(gameId);

      expect(mockGameRepository.startGame).toHaveBeenCalledWith(gameId);
      expect(result).toBe(mockResult);
    });

    it('deve chamar leaveGame no repository', async () => {
      const gameId = 'game123';
      const playerId = 'player123';
      const mockResult = { message: 'Player left' };

      mockGameRepository.leaveGame.mockResolvedValue(mockResult as any);

      const result = await gameService.leaveGame(gameId, playerId);

      expect(mockGameRepository.leaveGame).toHaveBeenCalledWith(gameId, playerId);
      expect(result).toBe(mockResult);
    });

    it('deve chamar endGame no repository', async () => {
      const gameId = 'game123';
      const winnerId = 'player123';
      const mockResult = { finished: true };

      mockGameRepository.endGame.mockResolvedValue(mockResult as any);

      const result = await gameService.endGame(gameId, winnerId);

      expect(mockGameRepository.endGame).toHaveBeenCalledWith(gameId, winnerId);
      expect(result).toBe(mockResult);
    });

    it('deve chamar getGameState no repository', async () => {
      const gameId = 'game123';
      const mockState = { active: true };

      mockGameRepository.getGameState.mockResolvedValue(mockState as any);

      const result = await gameService.getGameState(gameId);

      expect(mockGameRepository.getGameState).toHaveBeenCalledWith(gameId);
      expect(result).toBe(mockState);
    });

    it('deve chamar getGamePlayers no repository', async () => {
      const gameId = 'game123';
      const mockPlayers = [{ id: 'player1' }];

      mockGameRepository.getGamePlayers.mockResolvedValue(mockPlayers as any);

      const result = await gameService.getGamePlayers(gameId);

      expect(mockGameRepository.getGamePlayers).toHaveBeenCalledWith(gameId);
      expect(result).toBe(mockPlayers);
    });

    it('deve chamar getCurrentPlayer no repository', async () => {
      const gameId = 'game123';
      const mockPlayer = { id: 'player1' };

      mockGameRepository.getCurrentPlayer.mockResolvedValue(mockPlayer as any);

      const result = await gameService.getCurrentPlayer(gameId);

      expect(mockGameRepository.getCurrentPlayer).toHaveBeenCalledWith(gameId);
      expect(result).toBe(mockPlayer);
    });

    it('deve chamar drawCard no repository', async () => {
      const gameId = 'game123';
      const playerId = 'player123';
      const mockCard = { id: 'card1' };

      mockGameRepository.drawCard.mockResolvedValue(mockCard as any);

      const result = await gameService.drawCard(gameId, playerId);

      expect(mockGameRepository.drawCard).toHaveBeenCalledWith(gameId, playerId);
      expect(result).toBe(mockCard);
    });

    it('deve chamar getCurrentScores no repository', async () => {
      const gameId = 'game123';
      const mockScores = [{ playerId: 'player1', score: 100 }];

      mockGameRepository.getCurrentScores.mockResolvedValue(mockScores as any);

      const result = await gameService.getCurrentScores(gameId);

      expect(mockGameRepository.getCurrentScores).toHaveBeenCalledWith(gameId);
      expect(result).toBe(mockScores);
    });

    it('deve chamar playCard no repository sem cor escolhida', async () => {
      const gameId = 'game123';
      const playerId = 'player123';
      const cardId = 'card123';
      const mockResult = { success: true };

      mockGameRepository.playCard.mockResolvedValue(mockResult as any);

      const result = await gameService.playCard(gameId, playerId, cardId);

      expect(mockGameRepository.playCard).toHaveBeenCalledWith(gameId, playerId, cardId, undefined);
      expect(result).toBe(mockResult);
    });

    it('deve chamar playCard no repository com cor escolhida', async () => {
      const gameId = 'game123';
      const playerId = 'player123';
      const cardId = 'card123';
      const chosenColor = 'RED';
      const mockResult = { success: true };

      mockGameRepository.playCard.mockResolvedValue(mockResult as any);

      const result = await gameService.playCard(gameId, playerId, cardId, chosenColor);

      expect(mockGameRepository.playCard).toHaveBeenCalledWith(gameId, playerId, cardId, chosenColor);
      expect(result).toBe(mockResult);
    });

    it('deve chamar getPlayerHand no repository', async () => {
      const gameId = 'game123';
      const playerId = 'player123';
      const mockHand = [{ id: 'card1' }, { id: 'card2' }];

      mockGameRepository.getPlayerHand.mockResolvedValue(mockHand as any);

      const result = await gameService.getPlayerHand(gameId, playerId);

      expect(mockGameRepository.getPlayerHand).toHaveBeenCalledWith(gameId, playerId);
      expect(result).toBe(mockHand);
    });
  });
});
