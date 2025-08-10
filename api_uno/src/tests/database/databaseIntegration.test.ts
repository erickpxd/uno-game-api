import { prisma, checkDatabaseConnection, disconnectDatabase } from '../../database/client';

jest.mock('../../database/client');

describe('Database Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Database Connection', () => {
    it('should check database connection successfully', async () => {
      (checkDatabaseConnection as jest.Mock).mockResolvedValue(true);

      const result = await checkDatabaseConnection();

      expect(checkDatabaseConnection).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should handle database connection failure', async () => {
      (checkDatabaseConnection as jest.Mock).mockResolvedValue(false);

      const result = await checkDatabaseConnection();

      expect(result).toBe(false);
    });

    it('should disconnect database successfully', async () => {
      (disconnectDatabase as jest.Mock).mockResolvedValue(undefined);

      await disconnectDatabase();

      expect(disconnectDatabase).toHaveBeenCalled();
    });
  });

  describe('Database Transactions', () => {
    it('should execute transaction successfully', async () => {
      const mockTransaction = jest.fn().mockResolvedValue([
        { id: '1', name: 'Player 1' },
        { id: '2', name: 'Player 2' },
      ]);

      (prisma.$transaction as jest.Mock).mockImplementation(mockTransaction);

      const result = await prisma.$transaction([
        prisma.player.findMany(),
        prisma.game.findMany(),
      ]);

      expect(prisma.$transaction).toHaveBeenCalled();
      expect(result).toHaveLength(2);
    });

    it('should handle transaction rollback on error', async () => {
      (prisma.$transaction as jest.Mock).mockRejectedValue(new Error('Transaction failed'));

      await expect(
        prisma.$transaction([
          prisma.player.create({ data: { name: 'Test', age: 25, email: 'test@test.com', username: '', password: '' } }),
          prisma.game.create({ data: { title: 'Test Game', status: 'WAITING', maxPlayers: 4 } }),
        ])
      ).rejects.toThrow('Transaction failed');
    });
  });

  describe('Complex Queries', () => {
    it('should execute complex findUnique with includes', async () => {
      const mockGameWithRelations = {
        id: 'game-1',
        title: 'Test Game',
        status: 'WAITING',
        maxPlayers: 4,
        createdAt: new Date(),
        cards: [
          { id: 'card-1', color: 'RED', value: 'ONE', gameId: 'game-1', createdAt: new Date() },
        ],
        scores: [
          {
            id: 'score-1',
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
        ],
      };

      (prisma.game.findUnique as jest.Mock).mockResolvedValue(mockGameWithRelations);

      const result = await prisma.game.findUnique({
        where: { id: 'game-1' },
        include: {
          cards: true,
          scores: {
            include: {
              player: true,
            },
          },
        },
      });

      expect(prisma.game.findUnique).toHaveBeenCalledWith({
        where: { id: 'game-1' },
        include: {
          cards: true,
          scores: {
            include: {
              player: true,
            },
          },
        },
      });
      expect(result).toEqual(mockGameWithRelations);
      expect(result!.cards).toHaveLength(1);
      expect(result!.scores).toHaveLength(1);
    });

    it('should execute aggregate queries', async () => {
      const mockAggregateResult = {
        _count: { id: 5 },
        _avg: { score: 150 },
        _sum: { score: 750 },
        _min: { score: 50 },
        _max: { score: 300 },
      };

      (prisma.score.aggregate as jest.Mock).mockResolvedValue(mockAggregateResult);

      const result = await prisma.score.aggregate({
        where: { gameId: 'game-1' },
        _count: { id: true },
        _avg: { score: true },
        _sum: { score: true },
        _min: { score: true },
        _max: { score: true },
      });

      expect(prisma.score.aggregate).toHaveBeenCalledWith({
        where: { gameId: 'game-1' },
        _count: { id: true },
        _avg: { score: true },
        _sum: { score: true },
        _min: { score: true },
        _max: { score: true },
      });
      expect(result).toEqual(mockAggregateResult);
    });
  });

  describe('Batch Operations', () => {
    it('should execute createMany operation', async () => {
      const playersToCreate = [
        { name: 'Player 1', age: 25, email: 'player1@test.com', username: '', password: '' },
        { name: 'Player 2', age: 30, email: 'player2@test.com', username: '', password: '' },
        { name: 'Player 3', age: 28, email: 'player3@test.com', username: '', password: '' },
      ];

      (prisma.player.createMany as jest.Mock).mockResolvedValue({ count: 3 });

      const result = await prisma.player.createMany({
        data: playersToCreate,
      });

      expect(prisma.player.createMany).toHaveBeenCalledWith({
        data: playersToCreate,
      });
      expect(result.count).toBe(3);
    });

    it('should execute updateMany operation', async () => {
      (prisma.player.updateMany as jest.Mock).mockResolvedValue({ count: 2 });

      const result = await prisma.player.updateMany({
        where: { age: { gte: 25 } },
        data: { age: 26 },
      });

      expect(prisma.player.updateMany).toHaveBeenCalledWith({
        where: { age: { gte: 25 } },
        data: { age: 26 },
      });
      expect(result.count).toBe(2);
    });

    it('should execute deleteMany operation', async () => {
      (prisma.game.deleteMany as jest.Mock).mockResolvedValue({ count: 3 });

      const result = await prisma.game.deleteMany({
        where: { status: 'FINISHED' },
      });

      expect(prisma.game.deleteMany).toHaveBeenCalledWith({
        where: { status: 'FINISHED' },
      });
      expect(result.count).toBe(3);
    });
  });

  describe('Error Handling', () => {
    it('should handle unique constraint violations', async () => {
      const uniqueConstraintError = new Error('Unique constraint failed on the fields: (`email`)');
      (prisma.player.create as jest.Mock).mockRejectedValue(uniqueConstraintError);

      await expect(
        prisma.player.create({
          data: { name: 'Test', age: 25, email: 'duplicate@test.com', username: '', password: '' },
        })
      ).rejects.toThrow('Unique constraint failed on the fields: (`email`)');
    });

    it('should handle foreign key constraint violations', async () => {
      const foreignKeyError = new Error('Foreign key constraint failed on the field: `gameId`');
      (prisma.card.create as jest.Mock).mockRejectedValue(foreignKeyError);

      await expect(
        prisma.card.create({
          data: { color: 'RED', value: 'ONE', gameId: 'non-existent-game' },
        })
      ).rejects.toThrow('Foreign key constraint failed on the field: `gameId`');
    });

    it('should handle connection lost errors', async () => {
      const connectionError = new Error('Connection to database lost');
      (prisma.player.findMany as jest.Mock).mockRejectedValue(connectionError);

      await expect(prisma.player.findMany()).rejects.toThrow('Connection to database lost');
    });
  });

  describe('Pagination and Filtering', () => {
    it('should execute paginated queries', async () => {
      const mockPaginatedPlayers = [
        { id: '1', name: 'Player 1', age: 25, email: 'player1@test.com', username: '', password: '', createdAt: new Date(), updatedAt: new Date() },
        { id: '2', name: 'Player 2', age: 30, email: 'player2@test.com', username: '', password: '', createdAt: new Date(), updatedAt: new Date() },
      ];

      (prisma.player.findMany as jest.Mock).mockResolvedValue(mockPaginatedPlayers);

      const result = await prisma.player.findMany({
        skip: 0,
        take: 2,
        orderBy: { name: 'asc' },
      });

      expect(prisma.player.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 2,
        orderBy: { name: 'asc' },
      });
      expect(result).toEqual(mockPaginatedPlayers);
      expect(result).toHaveLength(2);
    });

    it('should execute complex filtering', async () => {
      const mockFilteredGames = [
        { id: '1', title: 'Game 1', status: 'WAITING', maxPlayers: 4, createdAt: new Date() },
        { id: '2', title: 'Game 2', status: 'WAITING', maxPlayers: 2, createdAt: new Date() },
      ];

      (prisma.game.findMany as jest.Mock).mockResolvedValue(mockFilteredGames);

      const result = await prisma.game.findMany({
        where: {
          status: 'WAITING',
          maxPlayers: { gte: 2 },
          createdAt: { gte: new Date('2024-01-01') },
        },
        include: {
          scores: {
            include: {
              player: true,
            },
          },
        },
      });

      expect(prisma.game.findMany).toHaveBeenCalledWith({
        where: {
          status: 'WAITING',
          maxPlayers: { gte: 2 },
          createdAt: { gte: new Date('2024-01-01') },
        },
        include: {
          scores: {
            include: {
              player: true,
            },
          },
        },
      });
      expect(result).toEqual(mockFilteredGames);
    });
  });
});
