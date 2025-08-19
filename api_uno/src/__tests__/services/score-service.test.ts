import { ScoreService } from '../../services/scoreService';
import { ScoreRepository, PlayerRepository, GameRepository } from '../../repositories';

// Mock dos repositories
jest.mock('../../repositories');
const MockScoreRepository = ScoreRepository as jest.MockedClass<typeof ScoreRepository>;
const MockPlayerRepository = PlayerRepository as jest.MockedClass<typeof PlayerRepository>;
const MockGameRepository = GameRepository as jest.MockedClass<typeof GameRepository>;

describe('ScoreService', () => {
  let scoreService: ScoreService;
  let mockScoreRepository: jest.Mocked<ScoreRepository>;
  let mockPlayerRepository: jest.Mocked<PlayerRepository>;
  let mockGameRepository: jest.Mocked<GameRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mocks
    mockScoreRepository = new MockScoreRepository() as jest.Mocked<ScoreRepository>;
    mockPlayerRepository = new MockPlayerRepository() as jest.Mocked<PlayerRepository>;
    mockGameRepository = new MockGameRepository() as jest.Mocked<GameRepository>;
    
    // Mock the constructor calls
    MockScoreRepository.mockImplementation(() => mockScoreRepository);
    MockPlayerRepository.mockImplementation(() => mockPlayerRepository);
    MockGameRepository.mockImplementation(() => mockGameRepository);
    
    scoreService = new ScoreService();
  });

  describe('createScore', () => {
    it('deve criar um score com sucesso quando player e game existem', async () => {
      const scoreData = {
        playerId: 'player123',
        gameId: 'game123',
        score: 150,
        position: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const player = {
        id: 'player123',
        name: 'Test Player',
        age: 25,
        email: 'test@email.com',
        username: 'testuser',
        password: 'hashed',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const game = {
        id: 'game123',
        title: 'Test Game',
        status: 'ACTIVE' as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: 'CLOCKWISE' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const createdScore = {
        id: 'score123',
        ...scoreData,
        timestamp: new Date()
      };

      mockPlayerRepository.findById.mockResolvedValue(player);
      mockGameRepository.findById.mockResolvedValue(game);
      mockScoreRepository.create.mockResolvedValue(createdScore);

      const result = await scoreService.createScore(scoreData);

      expect(mockPlayerRepository.findById).toHaveBeenCalledWith(scoreData.playerId);
      expect(mockGameRepository.findById).toHaveBeenCalledWith(scoreData.gameId);
      expect(mockScoreRepository.create).toHaveBeenCalledWith(scoreData);
      expect(result).toEqual(createdScore);
    });

    it('deve lançar erro quando o player não existe', async () => {
      const scoreData = {
        playerId: 'nonexistent-player',
        gameId: 'game123',
        score: 150,
        position: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const game = {
        id: 'game123',
        title: 'Test Game',
        status: 'ACTIVE' as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: 'CLOCKWISE' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPlayerRepository.findById.mockResolvedValue(null);
      mockGameRepository.findById.mockResolvedValue(game);

      await expect(scoreService.createScore(scoreData)).rejects.toThrow('O jogador especificado não existe');

      expect(mockPlayerRepository.findById).toHaveBeenCalledWith(scoreData.playerId);
      expect(mockGameRepository.findById).toHaveBeenCalledWith(scoreData.gameId);
      expect(mockScoreRepository.create).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o game não existe', async () => {
      const scoreData = {
        playerId: 'player123',
        gameId: 'nonexistent-game',
        score: 150,
        position: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const player = {
        id: 'player123',
        name: 'Test Player',
        age: 25,
        email: 'test@email.com',
        username: 'testuser',
        password: 'hashed',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPlayerRepository.findById.mockResolvedValue(player);
      mockGameRepository.findById.mockResolvedValue(null);

      await expect(scoreService.createScore(scoreData)).rejects.toThrow('O jogo especificado não existe');

      expect(mockPlayerRepository.findById).toHaveBeenCalledWith(scoreData.playerId);
      expect(mockGameRepository.findById).toHaveBeenCalledWith(scoreData.gameId);
      expect(mockScoreRepository.create).not.toHaveBeenCalled();
    });

    it('deve propagar erro do repository', async () => {
      const scoreData = {
        playerId: 'player123',
        gameId: 'game123',
        score: 150,
        position: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const player = {
        id: 'player123',
        name: 'Test Player',
        age: 25,
        email: 'test@email.com',
        username: 'testuser',
        password: 'hashed',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const game = {
        id: 'game123',
        title: 'Test Game',
        status: 'ACTIVE' as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: 'CLOCKWISE' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPlayerRepository.findById.mockResolvedValue(player);
      mockGameRepository.findById.mockResolvedValue(game);
      mockScoreRepository.create.mockRejectedValue(new Error('Database error'));

      await expect(scoreService.createScore(scoreData)).rejects.toThrow('Database error');

      expect(mockScoreRepository.create).toHaveBeenCalledWith(scoreData);
    });
  });

  describe('getScoreById', () => {
    it('deve retornar score quando encontrado', async () => {
      const scoreId = 'score123';
      const score = {
        id: scoreId,
        playerId: 'player123',
        gameId: 'game123',
        score: 150,
        position: 1,
        timestamp: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScoreRepository.findById.mockResolvedValue(score);

      const result = await scoreService.getScoreById(scoreId);

      expect(mockScoreRepository.findById).toHaveBeenCalledWith(scoreId);
      expect(result).toEqual(score);
    });

    it('deve retornar null quando score não encontrado', async () => {
      const scoreId = 'nonexistent-score';

      mockScoreRepository.findById.mockResolvedValue(null);

      const result = await scoreService.getScoreById(scoreId);

      expect(mockScoreRepository.findById).toHaveBeenCalledWith(scoreId);
      expect(result).toBeNull();
    });

    it('deve propagar erro do repository', async () => {
      const scoreId = 'score123';

      mockScoreRepository.findById.mockRejectedValue(new Error('Database error'));

      await expect(scoreService.getScoreById(scoreId)).rejects.toThrow('Database error');

      expect(mockScoreRepository.findById).toHaveBeenCalledWith(scoreId);
    });
  });

  describe('updateScore', () => {
    it('deve atualizar score com sucesso', async () => {
      const scoreId = 'score123';
      const updateData = {
        playerId: 'player123',
        gameId: 'game123',
        score: 200,
        position: 2,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const updatedScore = {
        id: scoreId,
        ...updateData,
        timestamp: new Date()
      };

      mockScoreRepository.update.mockResolvedValue(updatedScore);

      const result = await scoreService.updateScore(scoreId, updateData);

      expect(mockScoreRepository.update).toHaveBeenCalledWith(scoreId, updateData);
      expect(result).toEqual(updatedScore);
    });

    it('deve propagar erro do repository', async () => {
      const scoreId = 'score123';
      const updateData = {
        playerId: 'player123',
        gameId: 'game123',
        score: 200,
        position: 2,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScoreRepository.update.mockRejectedValue(new Error('Score not found'));

      await expect(scoreService.updateScore(scoreId, updateData)).rejects.toThrow('Score not found');

      expect(mockScoreRepository.update).toHaveBeenCalledWith(scoreId, updateData);
    });
  });

  describe('deleteScore', () => {
    it('deve deletar score com sucesso', async () => {
      const scoreId = 'score123';

      mockScoreRepository.delete.mockResolvedValue();

      await scoreService.deleteScore(scoreId);

      expect(mockScoreRepository.delete).toHaveBeenCalledWith(scoreId);
    });

    it('deve propagar erro do repository', async () => {
      const scoreId = 'score123';

      mockScoreRepository.delete.mockRejectedValue(new Error('Score not found'));

      await expect(scoreService.deleteScore(scoreId)).rejects.toThrow('Score not found');

      expect(mockScoreRepository.delete).toHaveBeenCalledWith(scoreId);
    });
  });

  describe('getScoresByGameId', () => {
    it('deve retornar scores do jogo', async () => {
      const gameId = 'game123';
      const scores = [
        {
          id: 'score1',
          playerId: 'player1',
          gameId,
          score: 150,
          position: 1,
          timestamp: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'score2',
          playerId: 'player2',
          gameId,
          score: 120,
          position: 2,
          timestamp: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockScoreRepository.findByGameId.mockResolvedValue(scores);

      const result = await scoreService.getScoresByGameId(gameId);

      expect(mockScoreRepository.findByGameId).toHaveBeenCalledWith(gameId);
      expect(result).toEqual(scores);
    });

    it('deve retornar array vazio quando não há scores', async () => {
      const gameId = 'game123';

      mockScoreRepository.findByGameId.mockResolvedValue([]);

      const result = await scoreService.getScoresByGameId(gameId);

      expect(mockScoreRepository.findByGameId).toHaveBeenCalledWith(gameId);
      expect(result).toEqual([]);
    });

    it('deve propagar erro do repository', async () => {
      const gameId = 'game123';

      mockScoreRepository.findByGameId.mockRejectedValue(new Error('Database error'));

      await expect(scoreService.getScoresByGameId(gameId)).rejects.toThrow('Database error');

      expect(mockScoreRepository.findByGameId).toHaveBeenCalledWith(gameId);
    });
  });

  describe('getScoresByPlayerId', () => {
    it('deve retornar scores do player', async () => {
      const playerId = 'player123';
      const scores = [
        {
          id: 'score1',
          playerId,
          gameId: 'game1',
          score: 150,
          position: 1,
          timestamp: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'score2',
          playerId,
          gameId: 'game2',
          score: 120,
          position: 2,
          timestamp: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockScoreRepository.findByPlayerId.mockResolvedValue(scores);

      const result = await scoreService.getScoresByPlayerId(playerId);

      expect(mockScoreRepository.findByPlayerId).toHaveBeenCalledWith(playerId);
      expect(result).toEqual(scores);
    });

    it('deve retornar array vazio quando não há scores', async () => {
      const playerId = 'player123';

      mockScoreRepository.findByPlayerId.mockResolvedValue([]);

      const result = await scoreService.getScoresByPlayerId(playerId);

      expect(mockScoreRepository.findByPlayerId).toHaveBeenCalledWith(playerId);
      expect(result).toEqual([]);
    });

    it('deve propagar erro do repository', async () => {
      const playerId = 'player123';

      mockScoreRepository.findByPlayerId.mockRejectedValue(new Error('Database error'));

      await expect(scoreService.getScoresByPlayerId(playerId)).rejects.toThrow('Database error');

      expect(mockScoreRepository.findByPlayerId).toHaveBeenCalledWith(playerId);
    });
  });
});
