import { Request, Response } from 'express';
import { GameController } from '../../controllers/gameController';
import { GameService } from '../../services/gameService';
import { validateGame } from '../../utils/validation';
import { formatResponse } from '../../utils/response';

jest.mock('../../services/gameService');
jest.mock('../../utils/validation');
jest.mock('../../utils/response');

describe('GameController', () => {
  let gameController: GameController;
  let mockGameService: jest.Mocked<GameService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    jest.clearAllMocks();
    gameController = new GameController();
    mockGameService = new GameService() as jest.Mocked<GameService>;
    (gameController as any).gameService = mockGameService;
    
    mockRequest = {
      body: {},
      params: {}
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
  });

  describe('create', () => {
    it('should create a new game successfully with valid data', async () => {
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

      mockRequest.body = gameData;
      (validateGame as jest.Mock).mockReturnValue({ isValid: true, errors: [] });
      mockGameService.createGame.mockResolvedValue(mockGame);
      (formatResponse as jest.Mock).mockReturnValue({
        success: true,
        data: mockGame,
        message: 'Jogo criado com sucesso'
      });

      await gameController.create(mockRequest as Request, mockResponse as Response);

      expect(validateGame).toHaveBeenCalledWith(gameData);
      expect(mockGameService.createGame).toHaveBeenCalledWith(gameData);
      expect(formatResponse).toHaveBeenCalledWith(true, mockGame, 'Jogo criado com sucesso');
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: mockGame,
        message: 'Jogo criado com sucesso'
      });
    });

    it('should return 400 when validation fails', async () => {
      const gameData = {
        title: '',
        status: 'INVALID',
        maxPlayers: 0
      };

      mockRequest.body = gameData;
      (validateGame as jest.Mock).mockReturnValue({ 
        isValid: false, 
        errors: ['Title is required', 'Invalid status', 'Max players must be greater than 0'] 
      });
      (formatResponse as jest.Mock).mockReturnValue({
        success: false,
        data: null,
        message: 'Dados inválidos',
        errors: ['Title is required', 'Invalid status', 'Max players must be greater than 0']
      });

      await gameController.create(mockRequest as Request, mockResponse as Response);

      expect(validateGame).toHaveBeenCalledWith(gameData);
      expect(mockGameService.createGame).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: 'Dados inválidos',
        errors: ['Title is required', 'Invalid status', 'Max players must be greater than 0']
      });
    });

    it('should return 500 when service throws error', async () => {
      const gameData = {
        title: 'Test Game',
        status: 'WAITING',
        maxPlayers: 4
      };

      mockRequest.body = gameData;
      (validateGame as jest.Mock).mockReturnValue({ isValid: true, errors: [] });
      mockGameService.createGame.mockRejectedValue(new Error('Database error'));
      (formatResponse as jest.Mock).mockReturnValue({
        success: false,
        data: null,
        message: 'Erro interno do servidor',
        errors: ['Database error']
      });

      await gameController.create(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: 'Erro interno do servidor',
        errors: ['Database error']
      });
    });
  });

  describe('joinGame', () => {
    it('should join game successfully', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };

      const mockResult = { success: true, message: 'Player joined successfully' };

      mockGameService.joinGame.mockResolvedValue(mockResult as any);

      await gameController.joinGame(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.joinGame).toHaveBeenCalledWith(gameId, playerId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Jogador adicionado ao jogo com sucesso',
        data: mockResult
      });
    });

    it('should return 400 when game is full', async () => {
      const gameId = 'game-1';
      const playerId = 'player-5';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };

      mockGameService.joinGame.mockRejectedValue(new Error('Game is full'));

      await gameController.joinGame(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Game is full',
        data: null
      });
    });

    it('should return 400 when game is not available', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };

      mockGameService.joinGame.mockRejectedValue(new Error('Game is not available'));

      await gameController.joinGame(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Game is not available',
        data: null
      });
    });
  });

  describe('startGame', () => {
    it('should start game successfully when players are ready', async () => {
      const gameId = 'game-1';

      mockRequest.params = { gameId };

      const mockResult = { success: true, message: 'Game started successfully' };

      mockGameService.startGame.mockResolvedValue(mockResult as any);

      await gameController.startGame(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.startGame).toHaveBeenCalledWith(gameId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Jogo iniciado com sucesso',
        data: mockResult
      });
    });

    it('should return 400 when not enough players', async () => {
      const gameId = 'game-1';

      mockRequest.params = { gameId };

      mockGameService.startGame.mockRejectedValue(new Error('Not enough players'));

      await gameController.startGame(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Not enough players',
        data: null
      });
    });

    it('should return 400 when game already started', async () => {
      const gameId = 'game-1';

      mockRequest.params = { gameId };

      mockGameService.startGame.mockRejectedValue(new Error('Game already started'));

      await gameController.startGame(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Game already started',
        data: null
      });
    });
  });

  describe('leaveGame', () => {
    it('should leave game successfully', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };

      const mockResult = { message: 'Jogador removido do jogo' };

      mockGameService.leaveGame.mockResolvedValue(mockResult);

      await gameController.leaveGame(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.leaveGame).toHaveBeenCalledWith(gameId, playerId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Jogador removido do jogo com sucesso',
        data: mockResult
      });
    });

    it('should return 400 when game is not in progress', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };

      mockGameService.leaveGame.mockRejectedValue(new Error('Game is not in progress'));

      await gameController.leaveGame(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Game is not in progress',
        data: null
      });
    });

    it('should return 400 when player is not in game', async () => {
      const gameId = 'game-1';
      const playerId = 'player-5';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };

      mockGameService.leaveGame.mockRejectedValue(new Error('Player is not in game'));

      await gameController.leaveGame(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Player is not in game',
        data: null
      });
    });
  });

  describe('endGame', () => {
    it('should end game successfully', async () => {
      const gameId = 'game-1';
      const winnerId = 'player-1';

      mockRequest.params = { gameId };
      mockRequest.body = { winnerId };

      const mockResult = { success: true, message: 'Game ended successfully' };

      mockGameService.endGame.mockResolvedValue(mockResult as any);

      await gameController.endGame(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.endGame).toHaveBeenCalledWith(gameId, winnerId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Jogo finalizado com sucesso',
        data: mockResult
      });
    });

    it('should end game without winner', async () => {
      const gameId = 'game-1';

      mockRequest.params = { gameId };
      mockRequest.body = {};

      const mockResult = { success: true, message: 'Game ended successfully' };

      mockGameService.endGame.mockResolvedValue(mockResult as any);

      await gameController.endGame(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.endGame).toHaveBeenCalledWith(gameId, undefined);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Jogo finalizado com sucesso',
        data: mockResult
      });
    });

    it('should return 400 when game already ended', async () => {
      const gameId = 'game-1';
      const winnerId = 'player-1';

      mockRequest.params = { gameId };
      mockRequest.body = { winnerId };

      mockGameService.endGame.mockRejectedValue(new Error('Game already ended'));

      await gameController.endGame(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Game already ended',
        data: null
      });
    });
  });

  describe('getGameState', () => {
    it('should get game state successfully', async () => {
      const gameId = 'game-1';

      mockRequest.params = { gameId };

      const mockGameState = { success: true, gameState: 'active' };

      mockGameService.getGameState.mockResolvedValue(mockGameState as any);

      await gameController.getGameState(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.getGameState).toHaveBeenCalledWith(gameId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Estado do jogo obtido com sucesso',
        data: mockGameState
      });
    });

    it('should return 404 when game state is not available', async () => {
      const gameId = 'game-1';

      mockRequest.params = { gameId };

      mockGameService.getGameState.mockRejectedValue(new Error('Game state not available'));

      await gameController.getGameState(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Game state not available',
        data: null
      });
    });

    it('should return 404 when game is not in progress', async () => {
      const gameId = 'game-1';

      mockRequest.params = { gameId };

      mockGameService.getGameState.mockRejectedValue(new Error('Game is not in progress'));

      await gameController.getGameState(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Game is not in progress',
        data: null
      });
    });
  });

  describe('getById', () => {
    it('should get game by id successfully', async () => {
      const gameId = 'game-1';

      mockRequest.params = { id: gameId };

      const mockGame = {
        id: 'game-1',
        title: 'Test Game',
        status: 'WAITING',
        maxPlayers: 4,
        createdAt: new Date()
      };

      mockGameService.getGameById.mockResolvedValue(mockGame);
      (formatResponse as jest.Mock).mockReturnValue({
        success: true,
        data: mockGame,
        message: 'Jogo encontrado'
      });

      await gameController.getById(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.getGameById).toHaveBeenCalledWith(gameId);
      expect(formatResponse).toHaveBeenCalledWith(true, mockGame, 'Jogo encontrado');
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: mockGame,
        message: 'Jogo encontrado'
      });
    });

    it('should return 404 when game not found', async () => {
      const gameId = 'nonexistent-game';

      mockRequest.params = { id: gameId };

      mockGameService.getGameById.mockResolvedValue(null);
      (formatResponse as jest.Mock).mockReturnValue({
        success: false,
        data: null,
        message: 'Jogo não encontrado'
      });

      await gameController.getById(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: 'Jogo não encontrado'
      });
    });

    it('should return 500 when service throws error', async () => {
      const gameId = 'game-1';

      mockRequest.params = { id: gameId };

      mockGameService.getGameById.mockRejectedValue(new Error('Database error'));
      (formatResponse as jest.Mock).mockReturnValue({
        success: false,
        data: null,
        message: 'Erro interno do servidor',
        errors: ['Database error']
      });

      await gameController.getById(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: 'Erro interno do servidor',
        errors: ['Database error']
      });
    });
  });

  describe('update', () => {
    it('should update game successfully', async () => {
      const gameId = 'game-1';
      const updateData = {
        title: 'Updated Game',
        status: 'PLAYING',
        maxPlayers: 6
      };

      const mockUpdatedGame = {
        id: 'game-1',
        title: 'Updated Game',
        status: 'PLAYING',
        maxPlayers: 6,
        createdAt: new Date()
      };

      mockRequest.params = { id: gameId };
      mockRequest.body = updateData;
      (validateGame as jest.Mock).mockReturnValue({ isValid: true, errors: [] });
      mockGameService.updateGame.mockResolvedValue(mockUpdatedGame);
      (formatResponse as jest.Mock).mockReturnValue({
        success: true,
        data: mockUpdatedGame,
        message: 'Jogo atualizado com sucesso'
      });

      await gameController.update(mockRequest as Request, mockResponse as Response);

      expect(validateGame).toHaveBeenCalledWith(updateData);
      expect(mockGameService.updateGame).toHaveBeenCalledWith(gameId, updateData);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: mockUpdatedGame,
        message: 'Jogo atualizado com sucesso'
      });
    });

    it('should return 400 when validation fails', async () => {
      const gameId = 'game-1';
      const updateData = {
        title: '',
        status: 'INVALID',
        maxPlayers: 0
      };

      mockRequest.params = { id: gameId };
      mockRequest.body = updateData;
      (validateGame as jest.Mock).mockReturnValue({ 
        isValid: false, 
        errors: ['Title is required', 'Invalid status'] 
      });
      (formatResponse as jest.Mock).mockReturnValue({
        success: false,
        data: null,
        message: 'Dados inválidos',
        errors: ['Title is required', 'Invalid status']
      });

      await gameController.update(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: 'Dados inválidos',
        errors: ['Title is required', 'Invalid status']
      });
    });

    it('should return 404 when game not found', async () => {
      const gameId = 'nonexistent-game';
      const updateData = {
        title: 'Updated Game',
        status: 'PLAYING',
        maxPlayers: 6
      };

      mockRequest.params = { id: gameId };
      mockRequest.body = updateData;
      (validateGame as jest.Mock).mockReturnValue({ isValid: true, errors: [] });
      
      const error = new Error('Game not found');
      (error as any).code = 'P2025';
      
      mockGameService.updateGame.mockRejectedValue(error);
      (formatResponse as jest.Mock).mockReturnValue({
        success: false,
        data: null,
        message: 'Jogo não encontrado'
      });

      await gameController.update(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: 'Jogo não encontrado'
      });
    });
  });

  describe('delete', () => {
    it('should delete game successfully', async () => {
      const gameId = 'game-1';

      mockRequest.params = { id: gameId };
      mockGameService.deleteGame.mockResolvedValue(undefined);
      (formatResponse as jest.Mock).mockReturnValue({
        success: true,
        data: null,
        message: 'Jogo excluído com sucesso'
      });

      await gameController.delete(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.deleteGame).toHaveBeenCalledWith(gameId);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: null,
        message: 'Jogo excluído com sucesso'
      });
    });

    it('should return 404 when game not found', async () => {
      const gameId = 'nonexistent-game';

      mockRequest.params = { id: gameId };
      
      const error = new Error('Game not found');
      (error as any).code = 'P2025';
      
      mockGameService.deleteGame.mockRejectedValue(error);
      (formatResponse as jest.Mock).mockReturnValue({
        success: false,
        data: null,
        message: 'Jogo não encontrado'
      });

      await gameController.delete(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: 'Jogo não encontrado'
      });
    });
  });

  describe('getGamePlayers', () => {
    it('should get game players successfully', async () => {
      const gameId = 'game-1';

      mockRequest.params = { gameId };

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

      mockGameService.getGamePlayers.mockResolvedValue(mockPlayers);

      await gameController.getGamePlayers(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.getGamePlayers).toHaveBeenCalledWith(gameId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Lista de jogadores obtida com sucesso',
        data: mockPlayers
      });
    });

    it('should return 404 when game not found', async () => {
      const gameId = 'nonexistent-game';

      mockRequest.params = { gameId };

      mockGameService.getGamePlayers.mockRejectedValue(new Error('Game not found'));

      await gameController.getGamePlayers(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Game not found',
        data: null
      });
    });
  });

  describe('getCurrentPlayer', () => {
    it('should get current player successfully', async () => {
      const gameId = 'game-1';

      mockRequest.params = { gameId };

      const mockCurrentPlayer = {
        id: 'player-1',
        name: 'Player 1',
        age: 25,
        email: 'player1@example.com',
        username: 'player1',
        password: 'hashedPassword',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockGameService.getCurrentPlayer.mockResolvedValue(mockCurrentPlayer);

      await gameController.getCurrentPlayer(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.getCurrentPlayer).toHaveBeenCalledWith(gameId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Jogador atual obtido com sucesso',
        data: mockCurrentPlayer
      });
    });

    it('should return 404 when no players in game', async () => {
      const gameId = 'game-1';

      mockRequest.params = { gameId };

      mockGameService.getCurrentPlayer.mockRejectedValue(new Error('Nenhum jogador encontrado no jogo'));

      await gameController.getCurrentPlayer(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Nenhum jogador encontrado no jogo',
        data: null
      });
    });

    it('should return 404 when game not found', async () => {
      const gameId = 'nonexistent-game';

      mockRequest.params = { gameId };

      mockGameService.getCurrentPlayer.mockRejectedValue(new Error('Game not found'));

      await gameController.getCurrentPlayer(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Game not found',
        data: null
      });
    });
  });

  describe('drawCard', () => {
    it('should draw card successfully', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };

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

      mockGameService.drawCard.mockResolvedValue(mockDrawnCard as any);

      await gameController.drawCard(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.drawCard).toHaveBeenCalledWith(gameId, playerId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Carta comprada com sucesso',
        data: mockDrawnCard
      });
    });

    it('should return 400 when game is not active', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };

      mockGameService.drawCard.mockRejectedValue(new Error('Jogo não está ativo'));

      await gameController.drawCard(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Jogo não está ativo',
        data: null
      });
    });

    it('should return 400 when not player turn', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };

      mockGameService.drawCard.mockRejectedValue(new Error('Não é o seu turno'));

      await gameController.drawCard(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Não é o seu turno',
        data: null
      });
    });

    it('should return 400 when no cards available', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };

      mockGameService.drawCard.mockRejectedValue(new Error('Não há cartas disponíveis para comprar'));

      await gameController.drawCard(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Não há cartas disponíveis para comprar',
        data: null
      });
    });
  });

  describe('getCurrentScores', () => {
    it('should get current scores successfully', async () => {
      const gameId = 'game-1';

      mockRequest.params = { gameId };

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

      mockGameService.getCurrentScores.mockResolvedValue(mockScores);

      await gameController.getCurrentScores(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.getCurrentScores).toHaveBeenCalledWith(gameId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Pontuações atuais obtidas com sucesso',
        data: mockScores
      });
    });

    it('should return 404 when game not found', async () => {
      const gameId = 'nonexistent-game';

      mockRequest.params = { gameId };

      mockGameService.getCurrentScores.mockRejectedValue(new Error('Game not found'));

      await gameController.getCurrentScores(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Game not found',
        data: null
      });
    });
  });

  describe('playCard', () => {
    it('should play card successfully', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';
      const cardId = 'card-1';
      const chosenColor = 'BLUE';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId, cardId, chosenColor };

      const mockResult = { success: true, message: 'Card played successfully' };

      mockGameService.playCard.mockResolvedValue(mockResult as any);

      await gameController.playCard(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.playCard).toHaveBeenCalledWith(gameId, playerId, cardId, chosenColor);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Carta jogada com sucesso',
        data: mockResult
      });
    });

    it('should play card without chosen color', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';
      const cardId = 'card-1';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId, cardId };

      const mockResult = { success: true, message: 'Card played successfully' };

      mockGameService.playCard.mockResolvedValue(mockResult as any);

      await gameController.playCard(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.playCard).toHaveBeenCalledWith(gameId, playerId, cardId, undefined);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Carta jogada com sucesso',
        data: mockResult
      });
    });

    it('should return 400 when card not found in hand', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';
      const cardId = 'nonexistent-card';

      mockRequest.params = { gameId };
      mockRequest.body = { playerId, cardId };

      mockGameService.playCard.mockRejectedValue(new Error('Carta não encontrada na mão do jogador'));

      await gameController.playCard(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Carta não encontrada na mão do jogador',
        data: null
      });
    });
  });

  describe('getPlayerHand', () => {
    it('should get player hand successfully', async () => {
      const gameId = 'game-1';
      const playerId = 'player-1';

      mockRequest.params = { gameId, playerId };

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

      mockGameService.getPlayerHand.mockResolvedValue(mockHand as any);

      await gameController.getPlayerHand(mockRequest as Request, mockResponse as Response);

      expect(mockGameService.getPlayerHand).toHaveBeenCalledWith(gameId, playerId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Mão do jogador obtida com sucesso',
        data: mockHand
      });
    });

    it('should return 404 when player not found', async () => {
      const gameId = 'game-1';
      const playerId = 'nonexistent-player';

      mockRequest.params = { gameId, playerId };

      mockGameService.getPlayerHand.mockRejectedValue(new Error('Player not found'));

      await gameController.getPlayerHand(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Player not found',
        data: null
      });
    });
  });
});
