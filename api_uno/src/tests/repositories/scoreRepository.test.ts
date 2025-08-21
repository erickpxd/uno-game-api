import { ScoreRepository } from '../../repositories/scoreRepository';
import { prisma } from '../../database/client';

jest.mock('../../database/client');

describe('ScoreRepository', () => {
  let scoreRepository: ScoreRepository;

  beforeEach(() => {
    scoreRepository = new ScoreRepository();
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new score successfully', async () => {
      const scoreData = {
        playerId: 'player-1',
        gameId: 'game-1',
        score: 100,
      };

      const expectedScore = {
        id: '1',
        playerId: 'player-1',
        gameId: 'game-1',
        score: 100,
        timestamp: new Date(),
      };

      (prisma.score.create as jest.Mock).mockResolvedValue(expectedScore);

      const result = await scoreRepository.create(scoreData);

      expect(prisma.score.create).toHaveBeenCalledWith({
        data: {
          playerId: 'player-1',
          gameId: 'game-1',
          score: 100,
        },
      });
      expect(result).toEqual(expectedScore);
    });

    it('should handle creation errors', async () => {
      const scoreData = {
        playerId: 'player-1',
        gameId: 'game-1',
        score: 100,
      };

      (prisma.score.create as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(scoreRepository.create(scoreData)).rejects.toThrow('Database error');
    });
  });

  describe('findById', () => {
    it('should find a score by id with relations successfully', async () => {
      const expectedScore = {
        id: '1',
        playerId: 'player-1',
        gameId: 'game-1',
        score: 100,
        timestamp: new Date(),
        player: {
          id: 'player-1',
          name: 'John Doe',
          age: 25,
          email: 'john@example.com',
          username: '',
          password: '',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        game: {
          id: 'game-1',
          title: 'Test Game',
          status: 'FINISHED',
          maxPlayers: 4,
          createdAt: new Date(),
        },
      };

      (prisma.score.findUnique as jest.Mock).mockResolvedValue(expectedScore);

      const result = await scoreRepository.findById('1');

      expect(prisma.score.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
        include: {
          player: true,
          game: true,
        },
      });
      expect(result).toEqual(expectedScore);
    });

    it('should return null when score not found', async () => {
      (prisma.score.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await scoreRepository.findById('999');

      expect(result).toBeNull();
    });
  });

  describe('findByGameId', () => {
    it('should find scores by game id successfully', async () => {
      const expectedScores = [
        {
          id: '1',
          playerId: 'player-1',
          gameId: 'game-1',
          score: 100,
          timestamp: new Date(),
          player: {
            id: 'player-1',
            name: 'John Doe',
            age: 25,
            email: 'john@example.com',
            username: '',
            password: '',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        },
        {
          id: '2',
          playerId: 'player-2',
          gameId: 'game-1',
          score: 150,
          timestamp: new Date(),
          player: {
            id: 'player-2',
            name: 'Jane Smith',
            age: 30,
            email: 'jane@example.com',
            username: '',
            password: '',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        },
      ];

      (prisma.score.findMany as jest.Mock).mockResolvedValue(expectedScores);

      const result = await scoreRepository.findByGameId('game-1');

      expect(prisma.score.findMany).toHaveBeenCalledWith({
        where: { gameId: 'game-1' },
        include: {
          player: true,
        },
      });
      expect(result).toEqual(expectedScores);
    });
  });

  describe('findByPlayerId', () => {
    it('should find scores by player id successfully', async () => {
      const expectedScores = [
        {
          id: '1',
          playerId: 'player-1',
          gameId: 'game-1',
          score: 100,
          timestamp: new Date(),
          game: {
            id: 'game-1',
            title: 'Game 1',
            status: 'FINISHED',
            maxPlayers: 4,
            createdAt: new Date(),
          },
        },
        {
          id: '2',
          playerId: 'player-1',
          gameId: 'game-2',
          score: 150,
          timestamp: new Date(),
          game: {
            id: 'game-2',
            title: 'Game 2',
            status: 'FINISHED',
            maxPlayers: 2,
            createdAt: new Date(),
          },
        },
      ];

      (prisma.score.findMany as jest.Mock).mockResolvedValue(expectedScores);

      const result = await scoreRepository.findByPlayerId('player-1');

      expect(prisma.score.findMany).toHaveBeenCalledWith({
        where: { playerId: 'player-1' },
        include: {
          game: true,
        },
      });
      expect(result).toEqual(expectedScores);
    });
  });

  describe('update', () => {
    it('should update a score successfully', async () => {
      const updateData = {
        playerId: 'player-1',
        gameId: 'game-1',
        score: 200,
      };

      const expectedScore = {
        id: '1',
        playerId: 'player-1',
        gameId: 'game-1',
        score: 200,
        timestamp: new Date(),
      };

      (prisma.score.update as jest.Mock).mockResolvedValue(expectedScore);

      const result = await scoreRepository.update('1', updateData);

      expect(prisma.score.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: {
          playerId: 'player-1',
          gameId: 'game-1',
          score: 200,
        },
      });
      expect(result).toEqual(expectedScore);
    });

    it('should handle update errors', async () => {
      const updateData = {
        playerId: 'player-1',
        gameId: 'game-1',
        score: 200,
      };

      (prisma.score.update as jest.Mock).mockRejectedValue(new Error('Update failed'));

      await expect(scoreRepository.update('1', updateData)).rejects.toThrow('Update failed');
    });
  });

  describe('delete', () => {
    it('should delete a score successfully', async () => {
      (prisma.score.delete as jest.Mock).mockResolvedValue(undefined);

      await scoreRepository.delete('1');

      expect(prisma.score.delete).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should handle delete errors', async () => {
      (prisma.score.delete as jest.Mock).mockRejectedValue(new Error('Delete failed'));

      await expect(scoreRepository.delete('1')).rejects.toThrow('Delete failed');
    });
  });
});
