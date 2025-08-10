import { CardRepository } from '../../repositories/cardRepository';
import { prisma } from '../../database/client';

jest.mock('../../database/client');

describe('CardRepository', () => {
  let cardRepository: CardRepository;

  beforeEach(() => {
    cardRepository = new CardRepository();
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new card successfully', async () => {
      const cardData = {
        color: 'RED' as const,
        value: 'ONE' as const,
        gameId: 'game-1',
      };

      const expectedCard = {
        id: '1',
        color: 'RED',
        value: 'ONE',
        gameId: 'game-1',
        createdAt: new Date(),
      };

      (prisma.card.create as jest.Mock).mockResolvedValue(expectedCard);

      const result = await cardRepository.create(cardData);

      expect(prisma.card.create).toHaveBeenCalledWith({
        data: {
          color: 'RED',
          value: 'ONE',
          gameId: 'game-1',
        },
      });
      expect(result).toEqual(expectedCard);
    });

    it('should handle creation errors', async () => {
      const cardData = {
        color: 'RED' as const,
        value: 'ONE' as const,
        gameId: 'game-1',
      };

      (prisma.card.create as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(cardRepository.create(cardData)).rejects.toThrow('Database error');
    });
  });

  describe('findById', () => {
    it('should find a card by id with game relation successfully', async () => {
      const expectedCard = {
        id: '1',
        color: 'RED',
        value: 'ONE',
        gameId: 'game-1',
        createdAt: new Date(),
        game: {
          id: 'game-1',
          title: 'Test Game',
          status: 'WAITING',
          maxPlayers: 4,
          createdAt: new Date(),
        },
      };

      (prisma.card.findUnique as jest.Mock).mockResolvedValue(expectedCard);

      const result = await cardRepository.findById('1');

      expect(prisma.card.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
        include: {
          game: true,
        },
      });
      expect(result).toEqual(expectedCard);
    });

    it('should return null when card not found', async () => {
      (prisma.card.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await cardRepository.findById('999');

      expect(result).toBeNull();
    });
  });

  describe('findByGameId', () => {
    it('should find cards by game id successfully', async () => {
      const expectedCards = [
        {
          id: '1',
          color: 'RED',
          value: 'ONE',
          gameId: 'game-1',
          createdAt: new Date(),
        },
        {
          id: '2',
          color: 'BLUE',
          value: 'TWO',
          gameId: 'game-1',
          createdAt: new Date(),
        },
      ];

      (prisma.card.findMany as jest.Mock).mockResolvedValue(expectedCards);

      const result = await cardRepository.findByGameId('game-1');

      expect(prisma.card.findMany).toHaveBeenCalledWith({
        where: { gameId: 'game-1' },
      });
      expect(result).toEqual(expectedCards);
    });
  });

  describe('update', () => {
    it('should update a card successfully', async () => {
      const updateData = {
        color: 'BLUE' as const,
        value: 'TWO' as const,
        gameId: 'game-2',
      };

      const expectedCard = {
        id: '1',
        color: 'BLUE',
        value: 'TWO',
        gameId: 'game-2',
        createdAt: new Date(),
      };

      (prisma.card.update as jest.Mock).mockResolvedValue(expectedCard);

      const result = await cardRepository.update('1', updateData);

      expect(prisma.card.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: {
          color: 'BLUE',
          value: 'TWO',
          gameId: 'game-2',
        },
      });
      expect(result).toEqual(expectedCard);
    });

    it('should handle update errors', async () => {
      const updateData = {
        color: 'BLUE' as const,
        value: 'TWO' as const,
        gameId: 'game-2',
      };

      (prisma.card.update as jest.Mock).mockRejectedValue(new Error('Update failed'));

      await expect(cardRepository.update('1', updateData)).rejects.toThrow('Update failed');
    });
  });

  describe('delete', () => {
    it('should delete a card successfully', async () => {
      (prisma.card.delete as jest.Mock).mockResolvedValue(undefined);

      await cardRepository.delete('1');

      expect(prisma.card.delete).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should handle delete errors', async () => {
      (prisma.card.delete as jest.Mock).mockRejectedValue(new Error('Delete failed'));

      await expect(cardRepository.delete('1')).rejects.toThrow('Delete failed');
    });
  });
});
