import { GameRepository } from '../../repositories/gameRepository';
import { prisma } from '../../database/client';

jest.mock('../../database/client');

describe('GameRepository', () => {
  let gameRepository: GameRepository;

  beforeEach(() => {
    gameRepository = new GameRepository();
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new game successfully', async () => {
      const gameData = {
        title: 'Test Game',
        status: 'WAITING' as const,
        maxPlayers: 4,
      };

      const expectedGame = {
        id: '1',
        title: 'Test Game',
        status: 'WAITING',
        maxPlayers: 4,
        createdAt: new Date(),
      };

      (prisma.game.create as jest.Mock).mockResolvedValue(expectedGame);

      const result = await gameRepository.create(gameData);

      expect(prisma.game.create).toHaveBeenCalledWith({
        data: {
          title: 'Test Game',
          status: 'WAITING',
          maxPlayers: 4,
        },
      });
      expect(result).toEqual(expectedGame);
    });

    it('should handle creation errors', async () => {
      const gameData = {
        title: 'Test Game',
        status: 'WAITING' as const,
        maxPlayers: 4,
      };

      (prisma.game.create as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(gameRepository.create(gameData)).rejects.toThrow('Database error');
    });
  });

  describe('findById', () => {
    it('should find a game by id with relations successfully', async () => {
      const expectedGame = {
        id: '1',
        title: 'Test Game',
        status: 'WAITING',
        maxPlayers: 4,
        createdAt: new Date(),
        cards: [],
        scores: [
          {
            id: 'score-1',
            playerId: 'player-1',
            gameId: '1',
            score: 0,
            position: 0,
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
        ],
      };

      (prisma.game.findUnique as jest.Mock).mockResolvedValue(expectedGame);

      const result = await gameRepository.findById('1');

      expect(prisma.game.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
        include: {
          cards: true,
          scores: {
            include: {
              player: true,
            },
          },
        },
      });
      expect(result).toEqual(expectedGame);
    });

    it('should return null when game not found', async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await gameRepository.findById('999');

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all games', async () => {
      const expectedGames = [
        {
          id: '1',
          title: 'Game 1',
          status: 'WAITING',
          maxPlayers: 4,
          createdAt: new Date(),
        },
        {
          id: '2',
          title: 'Game 2',
          status: 'PLAYING',
          maxPlayers: 2,
          createdAt: new Date(),
        },
      ];

      (prisma.game.findMany as jest.Mock).mockResolvedValue(expectedGames);

      const result = await gameRepository.findAll();

      expect(prisma.game.findMany).toHaveBeenCalledWith();
      expect(result).toEqual(expectedGames);
    });
  });

  describe('update', () => {
    it('should update a game successfully', async () => {
      const updateData = {
        title: 'Updated Game',
        status: 'PLAYING' as const,
        maxPlayers: 6,
      };

      const expectedGame = {
        id: '1',
        title: 'Updated Game',
        status: 'PLAYING',
        maxPlayers: 6,
        createdAt: new Date(),
      };

      (prisma.game.update as jest.Mock).mockResolvedValue(expectedGame);

      const result = await gameRepository.update('1', updateData);

      expect(prisma.game.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: {
          title: 'Updated Game',
          status: 'PLAYING',
          maxPlayers: 6,
        },
      });
      expect(result).toEqual(expectedGame);
    });

    it('should handle update errors', async () => {
      const updateData = {
        title: 'Updated Game',
        status: 'PLAYING' as const,
        maxPlayers: 6,
      };

      (prisma.game.update as jest.Mock).mockRejectedValue(new Error('Update failed'));

      await expect(gameRepository.update('1', updateData)).rejects.toThrow('Update failed');
    });
  });

  describe('delete', () => {
    it('should delete a game successfully', async () => {
      (prisma.game.delete as jest.Mock).mockResolvedValue(undefined);

      await gameRepository.delete('1');

      expect(prisma.game.delete).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should handle delete errors', async () => {
      (prisma.game.delete as jest.Mock).mockRejectedValue(new Error('Delete failed'));

      await expect(gameRepository.delete('1')).rejects.toThrow('Delete failed');
    });
  });
});
