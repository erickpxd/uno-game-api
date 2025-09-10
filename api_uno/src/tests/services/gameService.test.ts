import { GameService } from '../../services/gameService';
import { GameRepository } from '../../repositories/gameRepository';

jest.mock('../../repositories/gameRepository');

describe('GameService', () => {
  let gameService: GameService;
  let mockGameRepository: jest.Mocked<GameRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    gameService = new GameService();
    mockGameRepository = new GameRepository() as jest.Mocked<GameRepository>;
    (gameService as any).gameRepository = mockGameRepository;
  });

  describe('createGame', () => {
    it('should create a new game successfully', async () => {
      const gameData = {
        title: 'Test Game',
        status: 'WAITING',
        maxPlayers: 4
      };

      const mockGame = {
        id: 'game-1',
        title: 'Test Game',
        status: 'WAITING',
        maxPlayers: 4,
        createdAt: new Date()
      };

      mockGameRepository.create.mockResolvedValue(mockGame);

      const result = await gameService.createGame(gameData);

      expect(mockGameRepository.create).toHaveBeenCalledWith(gameData);
      expect(result).toEqual(mockGame);
    });

    it('should throw error when game creation fails', async () => {
      const gameData = {
        title: 'Test Game',
        status: 'WAITING',
        maxPlayers: 4
      };

      mockGameRepository.create.mockRejectedValue(new Error('Database error'));

      await expect(gameService.createGame(gameData)).rejects.toThrow('Database error');
      expect(mockGameRepository.create).toHaveBeenCalledWith(gameData);
    });
  });

  describe('joinGame', () => {
    it('should join game successfully', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      const mockResult = { success: true, message: 'Player joined successfully' };

      mockGameRepository.joinGame.mockResolvedValue(mockResult as any);

      const result = await gameService.joinGame(gameId, playerId);

      expect(mockGameRepository.joinGame).toHaveBeenCalledWith(gameId, playerId);
      expect(result).toEqual(mockResult);
    });

    it('should throw error when game is full', async () => {
      const gameId = 'game-1';
      const playerId = 'player-5';

      mockGameRepository.joinGame.mockRejectedValue(new Error('Game is full'));

      await expect(gameService.joinGame(gameId, playerId)).rejects.toThrow('Game is full');
      expect(mockGameRepository.joinGame).toHaveBeenCalledWith(gameId, playerId);
    });

    it('should throw error when game is not available', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockGameRepository.joinGame.mockRejectedValue(new Error('Game is not available'));

      await expect(gameService.joinGame(gameId, playerId)).rejects.toThrow('Game is not available');
      expect(mockGameRepository.joinGame).toHaveBeenCalledWith(gameId, playerId);
    });
  });

  describe('startGame', () => {
    it('should start game successfully when players are ready', async () => {
      const gameId = 'game-1';

      const mockResult = { success: true, message: 'Game started successfully' };

      mockGameRepository.startGame.mockResolvedValue(mockResult as any);

      const result = await gameService.startGame(gameId);

      expect(mockGameRepository.startGame).toHaveBeenCalledWith(gameId);
      expect(result).toEqual(mockResult);
    });

    it('should throw error when not enough players', async () => {
      const gameId = 'game-1';

      mockGameRepository.startGame.mockRejectedValue(new Error('Not enough players'));

      await expect(gameService.startGame(gameId)).rejects.toThrow('Not enough players');
      expect(mockGameRepository.startGame).toHaveBeenCalledWith(gameId);
    });

    it('should throw error when game already started', async () => {
      const gameId = 'game-1';

      mockGameRepository.startGame.mockRejectedValue(new Error('Game already started'));

      await expect(gameService.startGame(gameId)).rejects.toThrow('Game already started');
      expect(mockGameRepository.startGame).toHaveBeenCalledWith(gameId);
    });
  });

  describe('leaveGame', () => {
    it('should leave game successfully', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      const mockResult = { message: 'Jogador removido do jogo' };

      mockGameRepository.leaveGame.mockResolvedValue(mockResult);

      const result = await gameService.leaveGame(gameId, playerId);

      expect(mockGameRepository.leaveGame).toHaveBeenCalledWith(gameId, playerId);
      expect(result).toEqual(mockResult);
    });

    it('should throw error when game is not in progress', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockGameRepository.leaveGame.mockRejectedValue(new Error('Game is not in progress'));

      await expect(gameService.leaveGame(gameId, playerId)).rejects.toThrow('Game is not in progress');
      expect(mockGameRepository.leaveGame).toHaveBeenCalledWith(gameId, playerId);
    });

    it('should throw error when player is not in game', async () => {
      const gameId = 'game-1';
      const playerId = 'player-5';

      mockGameRepository.leaveGame.mockRejectedValue(new Error('Player is not in game'));

      await expect(gameService.leaveGame(gameId, playerId)).rejects.toThrow('Player is not in game');
      expect(mockGameRepository.leaveGame).toHaveBeenCalledWith(gameId, playerId);
    });
  });

  describe('endGame', () => {
    it('should end game successfully', async () => {
      const gameId = 'game-1';
      const winnerId = 'player-1';

      const mockResult = { success: true, message: 'Game ended successfully' };

      mockGameRepository.endGame.mockResolvedValue(mockResult as any);

      const result = await gameService.endGame(gameId, winnerId);

      expect(mockGameRepository.endGame).toHaveBeenCalledWith(gameId, winnerId);
      expect(result).toEqual(mockResult);
    });

    it('should end game without winner', async () => {
      const gameId = 'game-1';

      const mockResult = { success: true, message: 'Game ended successfully' };

      mockGameRepository.endGame.mockResolvedValue(mockResult as any);

      const result = await gameService.endGame(gameId);

      expect(mockGameRepository.endGame).toHaveBeenCalledWith(gameId, undefined);
      expect(result).toEqual(mockResult);
    });

    it('should throw error when game already ended', async () => {
      const gameId = 'game-1';
      const winnerId = 'player-1';

      mockGameRepository.endGame.mockRejectedValue(new Error('Game already ended'));

      await expect(gameService.endGame(gameId, winnerId)).rejects.toThrow('Game already ended');
      expect(mockGameRepository.endGame).toHaveBeenCalledWith(gameId, winnerId);
    });
  });

  describe('getGameState', () => {
    it('should get game state successfully', async () => {
      const gameId = 'game-1';

      const mockGameState = { success: true, gameState: 'active' };

      mockGameRepository.getGameState.mockResolvedValue(mockGameState as any);

      const result = await gameService.getGameState(gameId);

      expect(mockGameRepository.getGameState).toHaveBeenCalledWith(gameId);
      expect(result).toEqual(mockGameState);
    });

    it('should throw error when game state is not available', async () => {
      const gameId = 'game-1';

      mockGameRepository.getGameState.mockRejectedValue(new Error('Game state not available'));

      await expect(gameService.getGameState(gameId)).rejects.toThrow('Game state not available');
      expect(mockGameRepository.getGameState).toHaveBeenCalledWith(gameId);
    });

    it('should throw error when game is not in progress', async () => {
      const gameId = 'game-1';

      mockGameRepository.getGameState.mockRejectedValue(new Error('Game is not in progress'));

      await expect(gameService.getGameState(gameId)).rejects.toThrow('Game is not in progress');
      expect(mockGameRepository.getGameState).toHaveBeenCalledWith(gameId);
    });
  });

  describe('getGameById', () => {
    it('should get game by id successfully', async () => {
      const gameId = 'game-1';

      const mockGame = {
        id: 'game-1',
        title: 'Test Game',
        status: 'WAITING',
        maxPlayers: 4,
        createdAt: new Date()
      };

      mockGameRepository.findById.mockResolvedValue(mockGame);

      const result = await gameService.getGameById(gameId);

      expect(mockGameRepository.findById).toHaveBeenCalledWith(gameId);
      expect(result).toEqual(mockGame);
    });

    it('should return null when game not found', async () => {
      const gameId = 'nonexistent-game';

      mockGameRepository.findById.mockResolvedValue(null);

      const result = await gameService.getGameById(gameId);

      expect(mockGameRepository.findById).toHaveBeenCalledWith(gameId);
      expect(result).toBeNull();
    });
  });

  describe('updateGame', () => {
    it('should update game successfully', async () => {
      const gameId = 'game-1';
      const updateData = {
        title: 'Updated Game',
        status: 'ACTIVE',
        maxPlayers: 6
      };

      const mockUpdatedGame = {
        id: 'game-1',
        title: 'Updated Game',
        status: 'ACTIVE',
        maxPlayers: 6,
        createdAt: new Date()
      };

      mockGameRepository.update.mockResolvedValue(mockUpdatedGame);

      const result = await gameService.updateGame(gameId, updateData);

      expect(mockGameRepository.update).toHaveBeenCalledWith(gameId, updateData);
      expect(result).toEqual(mockUpdatedGame);
    });

    it('should throw error when game not found', async () => {
      const gameId = 'nonexistent-game';
      const updateData = {
        title: 'Updated Game',
        status: 'ACTIVE',
        maxPlayers: 6
      };

      mockGameRepository.update.mockRejectedValue(new Error('Game not found'));

      await expect(gameService.updateGame(gameId, updateData)).rejects.toThrow('Game not found');
      expect(mockGameRepository.update).toHaveBeenCalledWith(gameId, updateData);
    });
  });

  describe('deleteGame', () => {
    it('should delete game successfully', async () => {
      const gameId = 'game-1';

      mockGameRepository.delete.mockResolvedValue(undefined);

      await gameService.deleteGame(gameId);

      expect(mockGameRepository.delete).toHaveBeenCalledWith(gameId);
    });

    it('should throw error when game not found', async () => {
      const gameId = 'nonexistent-game';

      mockGameRepository.delete.mockRejectedValue(new Error('Game not found'));

      await expect(gameService.deleteGame(gameId)).rejects.toThrow('Game not found');
      expect(mockGameRepository.delete).toHaveBeenCalledWith(gameId);
    });
  });

  describe('getAllGames', () => {
    it('should get all games successfully', async () => {
      const mockGames = [
        {
          id: 'game-1',
          title: 'Game 1',
          status: 'WAITING',
          maxPlayers: 4,
          createdAt: new Date()
        },
        {
          id: 'game-2',
          title: 'Game 2',
          status: 'ACTIVE',
          maxPlayers: 6,
          createdAt: new Date()
        }
      ];

      mockGameRepository.findAll.mockResolvedValue(mockGames);

      const result = await gameService.getAllGames();

      expect(mockGameRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(mockGames);
    });

    it('should return empty array when no games exist', async () => {
      mockGameRepository.findAll.mockResolvedValue([]);

      const result = await gameService.getAllGames();

      expect(mockGameRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });

  describe('getGamePlayers', () => {
    it('should get game players successfully', async () => {
      const gameId = 'game-1';

      const mockPlayers = [
        {
          id: 'player-1',
          name: 'Player 1',
          score: 0,
          position: 0,
          joinedAt: new Date()
        },
        {
          id: 'player-2',
          name: 'Player 2',
          score: 50,
          position: 1,
          joinedAt: new Date()
        }
      ];

      mockGameRepository.getGamePlayers.mockResolvedValue(mockPlayers);

      const result = await gameService.getGamePlayers(gameId);

      expect(mockGameRepository.getGamePlayers).toHaveBeenCalledWith(gameId);
      expect(result).toEqual(mockPlayers);
    });

    it('should return empty array when no players in game', async () => {
      const gameId = 'game-1';

      mockGameRepository.getGamePlayers.mockResolvedValue([]);

      const result = await gameService.getGamePlayers(gameId);

      expect(mockGameRepository.getGamePlayers).toHaveBeenCalledWith(gameId);
      expect(result).toEqual([]);
    });

    it('should throw error when game not found', async () => {
      const gameId = 'nonexistent-game';

      mockGameRepository.getGamePlayers.mockRejectedValue(new Error('Game not found'));

      await expect(gameService.getGamePlayers(gameId)).rejects.toThrow('Game not found');
      expect(mockGameRepository.getGamePlayers).toHaveBeenCalledWith(gameId);
    });
  });

  describe('getCurrentPlayer', () => {
    it('should get current player successfully', async () => {
      const gameId = 'game-1';

      const mockCurrentPlayer = {
        id: 'player-1',
        name: 'Player 1',
        age: 25,
        email: 'player1@example.com',
        username: 'player1',
        password: 'hashedPassword',
        userId: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockGameRepository.getCurrentPlayer.mockResolvedValue(mockCurrentPlayer);

      const result = await gameService.getCurrentPlayer(gameId);

      expect(mockGameRepository.getCurrentPlayer).toHaveBeenCalledWith(gameId);
      expect(result).toEqual(mockCurrentPlayer);
    });

    it('should throw error when no players in game', async () => {
      const gameId = 'game-1';

      mockGameRepository.getCurrentPlayer.mockRejectedValue(new Error('Nenhum jogador encontrado no jogo'));

      await expect(gameService.getCurrentPlayer(gameId)).rejects.toThrow('Nenhum jogador encontrado no jogo');
      expect(mockGameRepository.getCurrentPlayer).toHaveBeenCalledWith(gameId);
    });

    it('should throw error when game not found', async () => {
      const gameId = 'nonexistent-game';

      mockGameRepository.getCurrentPlayer.mockRejectedValue(new Error('Game not found'));

      await expect(gameService.getCurrentPlayer(gameId)).rejects.toThrow('Game not found');
      expect(mockGameRepository.getCurrentPlayer).toHaveBeenCalledWith(gameId);
    });
  });

  describe('drawCard', () => {
    it('should draw card successfully', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      const mockDrawnCard = {
        id: 'card-1',
        color: 'RED',
        value: 'FIVE',
        gameId: 'game-1',
        playerId: 'player-1',
        position: 'HAND',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockGameRepository.drawCard.mockResolvedValue(mockDrawnCard as any);

      const result = await gameService.drawCard(gameId, playerId);

      expect(mockGameRepository.drawCard).toHaveBeenCalledWith(gameId, playerId);
      expect(result).toEqual(mockDrawnCard);
    });

    it('should throw error when game is not active', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockGameRepository.drawCard.mockRejectedValue(new Error('Jogo não está ativo'));

      await expect(gameService.drawCard(gameId, playerId)).rejects.toThrow('Jogo não está ativo');
      expect(mockGameRepository.drawCard).toHaveBeenCalledWith(gameId, playerId);
    });

    it('should throw error when not player turn', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockGameRepository.drawCard.mockRejectedValue(new Error('Não é o seu turno'));

      await expect(gameService.drawCard(gameId, playerId)).rejects.toThrow('Não é o seu turno');
      expect(mockGameRepository.drawCard).toHaveBeenCalledWith(gameId, playerId);
    });

    it('should throw error when no cards available', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockGameRepository.drawCard.mockRejectedValue(new Error('Não há cartas disponíveis para comprar'));

      await expect(gameService.drawCard(gameId, playerId)).rejects.toThrow('Não há cartas disponíveis para comprar');
      expect(mockGameRepository.drawCard).toHaveBeenCalledWith(gameId, playerId);
    });
  });

  describe('getCurrentScores', () => {
    it('should get current scores successfully', async () => {
      const gameId = 'game-1';

      const mockScores = [
        {
          playerId: 'player-1',
          playerName: 'Player 1',
          score: 100,
          position: 0
        },
        {
          playerId: 'player-2',
          playerName: 'Player 2',
          score: 75,
          position: 1
        },
        {
          playerId: 'player-3',
          playerName: 'Player 3',
          score: 50,
          position: 2
        }
      ];

      mockGameRepository.getCurrentScores.mockResolvedValue(mockScores);

      const result = await gameService.getCurrentScores(gameId);

      expect(mockGameRepository.getCurrentScores).toHaveBeenCalledWith(gameId);
      expect(result).toEqual(mockScores);
    });

    it('should return empty array when no scores available', async () => {
      const gameId = 'game-1';

      mockGameRepository.getCurrentScores.mockResolvedValue([]);

      const result = await gameService.getCurrentScores(gameId);

      expect(mockGameRepository.getCurrentScores).toHaveBeenCalledWith(gameId);
      expect(result).toEqual([]);
    });

    it('should throw error when game not found', async () => {
      const gameId = 'nonexistent-game';

      mockGameRepository.getCurrentScores.mockRejectedValue(new Error('Game not found'));

      await expect(gameService.getCurrentScores(gameId)).rejects.toThrow('Game not found');
      expect(mockGameRepository.getCurrentScores).toHaveBeenCalledWith(gameId);
    });
  });

  describe('playCard', () => {
    it('should play card successfully', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';
      const cardId = 'card-1';
      const chosenColor = 'BLUE';

      const mockResult = { success: true, message: 'Card played successfully' };

      mockGameRepository.playCard.mockResolvedValue(mockResult as any);

      const result = await gameService.playCard(gameId, playerId, cardId, chosenColor);

      expect(mockGameRepository.playCard).toHaveBeenCalledWith(gameId, playerId, cardId, chosenColor);
      expect(result).toEqual(mockResult);
    });

    it('should play card without chosen color', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';
      const cardId = 'card-1';

      const mockResult = { success: true, message: 'Card played successfully' };

      mockGameRepository.playCard.mockResolvedValue(mockResult as any);

      const result = await gameService.playCard(gameId, playerId, cardId);

      expect(mockGameRepository.playCard).toHaveBeenCalledWith(gameId, playerId, cardId, undefined);
      expect(result).toEqual(mockResult);
    });

    it('should throw error when card not found in hand', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';
      const cardId = 'nonexistent-card';

      mockGameRepository.playCard.mockRejectedValue(new Error('Carta não encontrada na mão do jogador'));

      await expect(gameService.playCard(gameId, playerId, cardId)).rejects.toThrow('Carta não encontrada na mão do jogador');
      expect(mockGameRepository.playCard).toHaveBeenCalledWith(gameId, playerId, cardId, undefined);
    });
  });

  describe('getPlayerHand', () => {
    it('should get player hand successfully', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      const mockHand = [
        {
          id: 'card-1',
          color: 'RED',
          value: 'FIVE',
          gameId: 'game-1',
          playerId: 'player-1',
          position: 'HAND',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'card-2',
          color: 'BLUE',
          value: 'SKIP',
          gameId: 'game-1',
          playerId: 'player-1',
          position: 'HAND',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockGameRepository.getPlayerHand.mockResolvedValue(mockHand as any);

      const result = await gameService.getPlayerHand(gameId, playerId);

      expect(mockGameRepository.getPlayerHand).toHaveBeenCalledWith(gameId, playerId);
      expect(result).toEqual(mockHand);
    });

    it('should return empty array when player has no cards', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockGameRepository.getPlayerHand.mockResolvedValue([]);

      const result = await gameService.getPlayerHand(gameId, playerId);

      expect(mockGameRepository.getPlayerHand).toHaveBeenCalledWith(gameId, playerId);
      expect(result).toEqual([]);
    });

    it('should throw error when player not found', async () => {
      const gameId = 'game-1';
      const playerId = 'nonexistent-player';

      mockGameRepository.getPlayerHand.mockRejectedValue(new Error('Player not found'));

      await expect(gameService.getPlayerHand(gameId, playerId)).rejects.toThrow('Player not found');
      expect(mockGameRepository.getPlayerHand).toHaveBeenCalledWith(gameId, playerId);
    });
  });
});
