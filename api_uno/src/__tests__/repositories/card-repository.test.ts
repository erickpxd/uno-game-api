import { CardRepository } from '../../repositories/cardRepository';

// Mock do prisma client
jest.mock('../../database/client', () => ({
  prisma: {
    card: {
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

describe('CardRepository', () => {
  let cardRepository: CardRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    cardRepository = new CardRepository();
  });

  describe('create', () => {
    it('deve criar uma carta com sucesso', async () => {
      const cardData = {
        color: 'RED' as const,
        value: 'FIVE' as const,
        gameId: 'game123',
        playerId: 'player123',
        position: 'HAND' as const
      };

      const createdCard = {
        id: 'card123',
        ...cardData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.card.create.mockResolvedValue(createdCard);

      const result = await cardRepository.create(cardData);

      expect(mockPrisma.card.create).toHaveBeenCalledWith({
        data: {
          color: cardData.color,
          value: cardData.value,
          gameId: cardData.gameId
        }
      });
      expect(result).toEqual(createdCard);
    });

    it('deve propagar erro do prisma', async () => {
      const cardData = {
        color: 'RED' as const,
        value: 'FIVE' as const,
        gameId: 'game123',
        playerId: 'player123',
        position: 'HAND' as const
      };

      mockPrisma.card.create.mockRejectedValue(new Error('Database error'));

      await expect(cardRepository.create(cardData)).rejects.toThrow('Database error');

      expect(mockPrisma.card.create).toHaveBeenCalledWith({
        data: {
          color: cardData.color,
          value: cardData.value,
          gameId: cardData.gameId
        }
      });
    });
  });

  describe('findById', () => {
    it('deve retornar carta quando encontrada', async () => {
      const cardId = 'card123';
      const card = {
        id: cardId,
        color: 'RED' as const,
        value: 'FIVE' as const,
        gameId: 'game123',
        playerId: 'player123',
        position: 'HAND' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.card.findUnique.mockResolvedValue(card);

      const result = await cardRepository.findById(cardId);

      expect(mockPrisma.card.findUnique).toHaveBeenCalledWith({
        where: { id: cardId },
        include: {
          game: true
        }
      });
      expect(result).toEqual(card);
    });

    it('deve retornar null quando carta não encontrada', async () => {
      const cardId = 'nonexistent-card';

      mockPrisma.card.findUnique.mockResolvedValue(null);

      const result = await cardRepository.findById(cardId);

      expect(mockPrisma.card.findUnique).toHaveBeenCalledWith({
        where: { id: cardId },
        include: {
          game: true
        }
      });
      expect(result).toBeNull();
    });

    it('deve propagar erro do prisma', async () => {
      const cardId = 'card123';

      mockPrisma.card.findUnique.mockRejectedValue(new Error('Database error'));

      await expect(cardRepository.findById(cardId)).rejects.toThrow('Database error');

      expect(mockPrisma.card.findUnique).toHaveBeenCalledWith({
        where: { id: cardId },
        include: {
          game: true
        }
      });
    });
  });

  describe('update', () => {
    it('deve atualizar carta com sucesso', async () => {
      const cardId = 'card123';
      const updateData = {
        color: 'BLUE' as const,
        value: 'THREE' as const,
        gameId: 'game123',
        playerId: 'player456',
        position: 'DISCARD' as const
      };

      const updatedCard = {
        id: cardId,
        ...updateData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.card.update.mockResolvedValue(updatedCard);

      const result = await cardRepository.update(cardId, updateData);

      expect(mockPrisma.card.update).toHaveBeenCalledWith({
        where: { id: cardId },
        data: {
          color: updateData.color,
          value: updateData.value,
          gameId: updateData.gameId
        }
      });
      expect(result).toEqual(updatedCard);
    });

    it('deve propagar erro do prisma', async () => {
      const cardId = 'card123';
      const updateData = {
        color: 'BLUE' as const,
        value: 'THREE' as const,
        gameId: 'game123',
        playerId: 'player456',
        position: 'DISCARD' as const
      };

      mockPrisma.card.update.mockRejectedValue(new Error('Card not found'));

      await expect(cardRepository.update(cardId, updateData)).rejects.toThrow('Card not found');

      expect(mockPrisma.card.update).toHaveBeenCalledWith({
        where: { id: cardId },
        data: {
          color: updateData.color,
          value: updateData.value,
          gameId: updateData.gameId
        }
      });
    });
  });

  describe('delete', () => {
    it('deve deletar carta com sucesso', async () => {
      const cardId = 'card123';

      mockPrisma.card.delete.mockResolvedValue({
        id: cardId,
        color: 'RED',
        value: 'FIVE',
        gameId: 'game123',
        playerId: 'player123',
        position: 'HAND',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await cardRepository.delete(cardId);

      expect(mockPrisma.card.delete).toHaveBeenCalledWith({
        where: { id: cardId }
      });
    });

    it('deve propagar erro do prisma', async () => {
      const cardId = 'card123';

      mockPrisma.card.delete.mockRejectedValue(new Error('Card not found'));

      await expect(cardRepository.delete(cardId)).rejects.toThrow('Card not found');

      expect(mockPrisma.card.delete).toHaveBeenCalledWith({
        where: { id: cardId }
      });
    });
  });

  describe('findByGameId', () => {
    it('deve retornar cartas do jogo', async () => {
      const gameId = 'game123';
      const cards = [
        {
          id: 'card1',
          color: 'RED' as const,
          value: 'FIVE' as const,
          gameId,
          playerId: 'player1',
          position: 'HAND' as const,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'card2',
          color: 'BLUE' as const,
          value: 'THREE' as const,
          gameId,
          playerId: 'player2',
          position: 'HAND' as const,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockPrisma.card.findMany.mockResolvedValue(cards);

      const result = await cardRepository.findByGameId(gameId);

      expect(mockPrisma.card.findMany).toHaveBeenCalledWith({
        where: { gameId }
      });
      expect(result).toEqual(cards);
    });

    it('deve retornar array vazio quando não há cartas', async () => {
      const gameId = 'game123';

      mockPrisma.card.findMany.mockResolvedValue([]);

      const result = await cardRepository.findByGameId(gameId);

      expect(mockPrisma.card.findMany).toHaveBeenCalledWith({
        where: { gameId }
      });
      expect(result).toEqual([]);
    });

    it('deve propagar erro do prisma', async () => {
      const gameId = 'game123';

      mockPrisma.card.findMany.mockRejectedValue(new Error('Database error'));

      await expect(cardRepository.findByGameId(gameId)).rejects.toThrow('Database error');

      expect(mockPrisma.card.findMany).toHaveBeenCalledWith({
        where: { gameId }
      });
    });
  });
});
