import { ScoreRepository } from '../../repositories/scoreRepository';

// Mock do prisma client
jest.mock('../../database/client', () => ({
  prisma: {
    score: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findMany: jest.fn(),
    }
  }
}));

import { prisma } from '../../database/client';
const mockPrisma = prisma as any;

describe('ScoreRepository', () => {
  let scoreRepository: ScoreRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    scoreRepository = new ScoreRepository();
  });

  describe('create', () => {
    it('deve criar uma pontuação com sucesso', async () => {
      const scoreData = {
        playerId: 'player123',
        gameId: 'game123',
        score: 150,
        position: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const createdScore = {
        id: 'score123',
        ...scoreData,
        timestamp: new Date()
      };

      mockPrisma.score.create.mockResolvedValue(createdScore);

      const result = await scoreRepository.create(scoreData);

      expect(mockPrisma.score.create).toHaveBeenCalledWith({
        data: {
          playerId: scoreData.playerId,
          gameId: scoreData.gameId,
          score: scoreData.score
        }
      });
      expect(result).toEqual(createdScore);
    });

    it('deve propagar erro do prisma', async () => {
      const scoreData = {
        playerId: 'player123',
        gameId: 'game123',
        score: 150,
        position: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.score.create.mockRejectedValue(new Error('Database error'));

      await expect(scoreRepository.create(scoreData)).rejects.toThrow('Database error');

      expect(mockPrisma.score.create).toHaveBeenCalledWith({
        data: {
          playerId: scoreData.playerId,
          gameId: scoreData.gameId,
          score: scoreData.score
        }
      });
    });
  });

  describe('findById', () => {
    it('deve retornar pontuação quando encontrada', async () => {
      const scoreId = 'score123';
      const score = {
        id: scoreId,
        playerId: 'player123',
        gameId: 'game123',
        score: 150,
        position: 1,
        timestamp: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        player: {
          id: 'player123',
          name: 'João Silva',
          email: 'joao@email.com'
        },
        game: {
          id: 'game123',
          title: 'Test Game',
          status: 'ACTIVE'
        }
      };

      mockPrisma.score.findUnique.mockResolvedValue(score);

      const result = await scoreRepository.findById(scoreId);

      expect(mockPrisma.score.findUnique).toHaveBeenCalledWith({
        where: { id: scoreId },
        include: {
          player: true,
          game: true
        }
      });
      expect(result).toEqual(score);
    });

    it('deve retornar null quando pontuação não encontrada', async () => {
      const scoreId = 'nonexistent-score';

      mockPrisma.score.findUnique.mockResolvedValue(null);

      const result = await scoreRepository.findById(scoreId);

      expect(mockPrisma.score.findUnique).toHaveBeenCalledWith({
        where: { id: scoreId },
        include: {
          player: true,
          game: true
        }
      });
      expect(result).toBeNull();
    });

    it('deve propagar erro do prisma', async () => {
      const scoreId = 'score123';

      mockPrisma.score.findUnique.mockRejectedValue(new Error('Database error'));

      await expect(scoreRepository.findById(scoreId)).rejects.toThrow('Database error');

      expect(mockPrisma.score.findUnique).toHaveBeenCalledWith({
        where: { id: scoreId },
        include: {
          player: true,
          game: true
        }
      });
    });
  });

  describe('update', () => {
    it('deve atualizar pontuação com sucesso', async () => {
      const scoreId = 'score123';
      const updateData = {
        playerId: 'player456',
        gameId: 'game456',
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

      mockPrisma.score.update.mockResolvedValue(updatedScore);

      const result = await scoreRepository.update(scoreId, updateData);

      expect(mockPrisma.score.update).toHaveBeenCalledWith({
        where: { id: scoreId },
        data: {
          playerId: updateData.playerId,
          gameId: updateData.gameId,
          score: updateData.score
        }
      });
      expect(result).toEqual(updatedScore);
    });

    it('deve propagar erro do prisma ao atualizar', async () => {
      const scoreId = 'score123';
      const updateData = {
        playerId: 'player456',
        gameId: 'game456',
        score: 200,
        position: 2,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.score.update.mockRejectedValue(new Error('Score not found'));

      await expect(scoreRepository.update(scoreId, updateData)).rejects.toThrow('Score not found');

      expect(mockPrisma.score.update).toHaveBeenCalledWith({
        where: { id: scoreId },
        data: {
          playerId: updateData.playerId,
          gameId: updateData.gameId,
          score: updateData.score
        }
      });
    });
  });

  describe('delete', () => {
    it('deve deletar pontuação com sucesso', async () => {
      const scoreId = 'score123';

      mockPrisma.score.delete.mockResolvedValue({
        id: scoreId,
        playerId: 'player123',
        gameId: 'game123',
        score: 150,
        position: 1,
        timestamp: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await scoreRepository.delete(scoreId);

      expect(mockPrisma.score.delete).toHaveBeenCalledWith({
        where: { id: scoreId }
      });
    });

    it('deve propagar erro do prisma ao deletar', async () => {
      const scoreId = 'score123';

      mockPrisma.score.delete.mockRejectedValue(new Error('Score not found'));

      await expect(scoreRepository.delete(scoreId)).rejects.toThrow('Score not found');

      expect(mockPrisma.score.delete).toHaveBeenCalledWith({
        where: { id: scoreId }
      });
    });
  });

  describe('findByGameId', () => {
    it('deve retornar pontuações do jogo', async () => {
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
          updatedAt: new Date(),
          player: {
            id: 'player1',
            name: 'João Silva',
            email: 'joao@email.com'
          }
        },
        {
          id: 'score2',
          playerId: 'player2',
          gameId,
          score: 120,
          position: 2,
          timestamp: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
          player: {
            id: 'player2',
            name: 'Maria Santos',
            email: 'maria@email.com'
          }
        }
      ];

      mockPrisma.score.findMany.mockResolvedValue(scores);

      const result = await scoreRepository.findByGameId(gameId);

      expect(mockPrisma.score.findMany).toHaveBeenCalledWith({
        where: { gameId },
        include: {
          player: true
        }
      });
      expect(result).toEqual(scores);
    });

    it('deve retornar array vazio quando não há pontuações', async () => {
      const gameId = 'game123';

      mockPrisma.score.findMany.mockResolvedValue([]);

      const result = await scoreRepository.findByGameId(gameId);

      expect(mockPrisma.score.findMany).toHaveBeenCalledWith({
        where: { gameId },
        include: {
          player: true
        }
      });
      expect(result).toEqual([]);
    });

    it('deve propagar erro do prisma', async () => {
      const gameId = 'game123';

      mockPrisma.score.findMany.mockRejectedValue(new Error('Database error'));

      await expect(scoreRepository.findByGameId(gameId)).rejects.toThrow('Database error');

      expect(mockPrisma.score.findMany).toHaveBeenCalledWith({
        where: { gameId },
        include: {
          player: true
        }
      });
    });
  });

  describe('findByPlayerId', () => {
    it('deve retornar pontuações do jogador', async () => {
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
          updatedAt: new Date(),
          game: {
            id: 'game1',
            title: 'Jogo 1',
            status: 'FINISHED'
          }
        },
        {
          id: 'score2',
          playerId,
          gameId: 'game2',
          score: 120,
          position: 2,
          timestamp: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
          game: {
            id: 'game2',
            title: 'Jogo 2',
            status: 'ACTIVE'
          }
        }
      ];

      mockPrisma.score.findMany.mockResolvedValue(scores);

      const result = await scoreRepository.findByPlayerId(playerId);

      expect(mockPrisma.score.findMany).toHaveBeenCalledWith({
        where: { playerId },
        include: {
          game: true
        }
      });
      expect(result).toEqual(scores);
    });

    it('deve retornar array vazio quando jogador não tem pontuações', async () => {
      const playerId = 'player123';

      mockPrisma.score.findMany.mockResolvedValue([]);

      const result = await scoreRepository.findByPlayerId(playerId);

      expect(mockPrisma.score.findMany).toHaveBeenCalledWith({
        where: { playerId },
        include: {
          game: true
        }
      });
      expect(result).toEqual([]);
    });

    it('deve propagar erro do prisma', async () => {
      const playerId = 'player123';

      mockPrisma.score.findMany.mockRejectedValue(new Error('Database error'));

      await expect(scoreRepository.findByPlayerId(playerId)).rejects.toThrow('Database error');

      expect(mockPrisma.score.findMany).toHaveBeenCalledWith({
        where: { playerId },
        include: {
          game: true
        }
      });
    });
  });
});
