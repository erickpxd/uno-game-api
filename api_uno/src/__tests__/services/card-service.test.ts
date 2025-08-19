import { CardService } from '../../services/cardService';
import { CardRepository, GameRepository } from '../../repositories';

// Mock dos repositories
jest.mock('../../repositories');
const MockCardRepository = CardRepository as jest.MockedClass<typeof CardRepository>;
const MockGameRepository = GameRepository as jest.MockedClass<typeof GameRepository>;

describe('CardService', () => {
  let cardService: CardService;
  let mockCardRepository: jest.Mocked<CardRepository>;
  let mockGameRepository: jest.Mocked<GameRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mocks
    mockCardRepository = new MockCardRepository() as jest.Mocked<CardRepository>;
    mockGameRepository = new MockGameRepository() as jest.Mocked<GameRepository>;
    
    // Mock the constructor calls
    MockCardRepository.mockImplementation(() => mockCardRepository);
    MockGameRepository.mockImplementation(() => mockGameRepository);
    
    cardService = new CardService();
  });

  describe('createCard', () => {
    it('deve criar uma carta com sucesso quando o jogo existe', async () => {
      const cardData = {
        color: 'RED' as const,
        value: 'FIVE' as const,
        gameId: 'game123',
        playerId: 'player123',
        position: 'HAND' as const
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

      const createdCard = {
        id: 'card123',
        ...cardData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockGameRepository.findById.mockResolvedValue(game);
      mockCardRepository.create.mockResolvedValue(createdCard);

      const result = await cardService.createCard(cardData);

      expect(mockGameRepository.findById).toHaveBeenCalledWith(cardData.gameId);
      expect(mockCardRepository.create).toHaveBeenCalledWith(cardData);
      expect(result).toEqual(createdCard);
    });

    it('deve lançar erro quando o jogo não existe', async () => {
      const cardData = {
        color: 'RED' as const,
        value: 'FIVE' as const,
        gameId: 'nonexistent-game',
        playerId: 'player123',
        position: 'HAND' as const
      };

      mockGameRepository.findById.mockResolvedValue(null);

      await expect(cardService.createCard(cardData)).rejects.toThrow('O jogo especificado não existe');

      expect(mockGameRepository.findById).toHaveBeenCalledWith(cardData.gameId);
      expect(mockCardRepository.create).not.toHaveBeenCalled();
    });

    it('deve propagar erro do repository', async () => {
      const cardData = {
        color: 'RED' as const,
        value: 'FIVE' as const,
        gameId: 'game123',
        playerId: 'player123',
        position: 'HAND' as const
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

      mockGameRepository.findById.mockResolvedValue(game);
      mockCardRepository.create.mockRejectedValue(new Error('Database error'));

      await expect(cardService.createCard(cardData)).rejects.toThrow('Database error');

      expect(mockGameRepository.findById).toHaveBeenCalledWith(cardData.gameId);
      expect(mockCardRepository.create).toHaveBeenCalledWith(cardData);
    });
  });

  describe('getCardById', () => {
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

      mockCardRepository.findById.mockResolvedValue(card);

      const result = await cardService.getCardById(cardId);

      expect(mockCardRepository.findById).toHaveBeenCalledWith(cardId);
      expect(result).toEqual(card);
    });

    it('deve retornar null quando carta não encontrada', async () => {
      const cardId = 'nonexistent-card';

      mockCardRepository.findById.mockResolvedValue(null);

      const result = await cardService.getCardById(cardId);

      expect(mockCardRepository.findById).toHaveBeenCalledWith(cardId);
      expect(result).toBeNull();
    });

    it('deve propagar erro do repository', async () => {
      const cardId = 'card123';

      mockCardRepository.findById.mockRejectedValue(new Error('Database error'));

      await expect(cardService.getCardById(cardId)).rejects.toThrow('Database error');

      expect(mockCardRepository.findById).toHaveBeenCalledWith(cardId);
    });
  });

  describe('updateCard', () => {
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

      mockCardRepository.update.mockResolvedValue(updatedCard);

      const result = await cardService.updateCard(cardId, updateData);

      expect(mockCardRepository.update).toHaveBeenCalledWith(cardId, updateData);
      expect(result).toEqual(updatedCard);
    });

    it('deve propagar erro do repository', async () => {
      const cardId = 'card123';
      const updateData = {
        color: 'BLUE' as const,
        value: 'THREE' as const,
        gameId: 'game123',
        playerId: 'player456',
        position: 'DISCARD' as const
      };

      mockCardRepository.update.mockRejectedValue(new Error('Card not found'));

      await expect(cardService.updateCard(cardId, updateData)).rejects.toThrow('Card not found');

      expect(mockCardRepository.update).toHaveBeenCalledWith(cardId, updateData);
    });
  });

  describe('deleteCard', () => {
    it('deve deletar carta com sucesso', async () => {
      const cardId = 'card123';

      mockCardRepository.delete.mockResolvedValue();

      await cardService.deleteCard(cardId);

      expect(mockCardRepository.delete).toHaveBeenCalledWith(cardId);
    });

    it('deve propagar erro do repository', async () => {
      const cardId = 'card123';

      mockCardRepository.delete.mockRejectedValue(new Error('Card not found'));

      await expect(cardService.deleteCard(cardId)).rejects.toThrow('Card not found');

      expect(mockCardRepository.delete).toHaveBeenCalledWith(cardId);
    });
  });

  describe('getCardsByGameId', () => {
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

      mockCardRepository.findByGameId.mockResolvedValue(cards);

      const result = await cardService.getCardsByGameId(gameId);

      expect(mockCardRepository.findByGameId).toHaveBeenCalledWith(gameId);
      expect(result).toEqual(cards);
    });

    it('deve retornar array vazio quando não há cartas', async () => {
      const gameId = 'game123';

      mockCardRepository.findByGameId.mockResolvedValue([]);

      const result = await cardService.getCardsByGameId(gameId);

      expect(mockCardRepository.findByGameId).toHaveBeenCalledWith(gameId);
      expect(result).toEqual([]);
    });

    it('deve propagar erro do repository', async () => {
      const gameId = 'game123';

      mockCardRepository.findByGameId.mockRejectedValue(new Error('Database error'));

      await expect(cardService.getCardsByGameId(gameId)).rejects.toThrow('Database error');

      expect(mockCardRepository.findByGameId).toHaveBeenCalledWith(gameId);
    });
  });
});
