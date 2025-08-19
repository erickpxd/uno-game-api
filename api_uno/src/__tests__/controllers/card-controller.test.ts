import { Request, Response } from 'express';
import { CardController } from '../../controllers/cardController';
import { CardService } from '../../services/cardService';

// Mock do CardService
jest.mock('../../services/cardService');
const MockCardService = CardService as jest.MockedClass<typeof CardService>;

// Mock da função de validação
jest.mock('../../utils/validation');
import { validateCard } from '../../utils/validation';
const mockValidateCard = validateCard as jest.MockedFunction<typeof validateCard>;

describe('CardController', () => {
  let cardController: CardController;
  let mockCardService: jest.Mocked<CardService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mocks
    mockCardService = new MockCardService() as jest.Mocked<CardService>;
    MockCardService.mockImplementation(() => mockCardService);
    
    cardController = new CardController();
    
    mockRequest = {
      body: {},
      params: {}
    };
    
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  describe('create', () => {
    it('deve criar carta com sucesso', async () => {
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

      mockRequest.body = cardData;
      mockValidateCard.mockReturnValue({ isValid: true, errors: [] });
      mockCardService.createCard.mockResolvedValue(createdCard);

      await cardController.create(mockRequest as Request, mockResponse as Response);

      expect(validateCard).toHaveBeenCalledWith(cardData);
      expect(mockCardService.createCard).toHaveBeenCalledWith(cardData);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: createdCard,
        message: "Carta criada com sucesso",
        errors: []
      });
    });

    it('deve retornar erro de validação', async () => {
      const cardData = {
        color: '',
        value: '',
        gameId: '',
        playerId: '',
        position: ''
      };

      mockRequest.body = cardData;
      mockValidateCard.mockReturnValue({
        isValid: false,
        errors: ['Cor é obrigatória', 'Valor é obrigatório', 'Game ID é obrigatório']
      });

      await cardController.create(mockRequest as Request, mockResponse as Response);

      expect(validateCard).toHaveBeenCalledWith(cardData);
      expect(mockCardService.createCard).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ['Cor é obrigatória', 'Valor é obrigatório', 'Game ID é obrigatório']
      });
    });

    it('deve retornar erro quando jogo não existe', async () => {
      const cardData = {
        color: 'RED' as const,
        value: 'FIVE' as const,
        gameId: 'nonexistent-game',
        playerId: 'player123',
        position: 'HAND' as const
      };

      mockRequest.body = cardData;
      mockValidateCard.mockReturnValue({ isValid: true, errors: [] });
      mockCardService.createCard.mockRejectedValue(new Error('O jogo especificado não existe'));

      await cardController.create(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Jogo não encontrado",
        errors: ['O jogo especificado não existe']
      });
    });

    it('deve tratar erro interno do servidor', async () => {
      const cardData = {
        color: 'RED' as const,
        value: 'FIVE' as const,
        gameId: 'game123',
        playerId: 'player123',
        position: 'HAND' as const
      };

      mockRequest.body = cardData;
      mockValidateCard.mockReturnValue({ isValid: true, errors: [] });
      mockCardService.createCard.mockRejectedValue(new Error('Database error'));

      await cardController.create(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ['Database error']
      });
    });
  });

  describe('getById', () => {
    it('deve retornar carta por ID', async () => {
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

      mockRequest.params = { id: cardId };
      mockCardService.getCardById.mockResolvedValue(card);

      await cardController.getById(mockRequest as Request, mockResponse as Response);

      expect(mockCardService.getCardById).toHaveBeenCalledWith(cardId);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: card,
        message: "Carta encontrada",
        errors: []
      });
    });

    it('deve retornar 404 quando carta não encontrada', async () => {
      const cardId = 'nonexistent-card';

      mockRequest.params = { id: cardId };
      mockCardService.getCardById.mockResolvedValue(null);

      await cardController.getById(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Carta não encontrada",
        errors: []
      });
    });

    it('deve tratar erro interno do servidor', async () => {
      const cardId = 'card123';

      mockRequest.params = { id: cardId };
      mockCardService.getCardById.mockRejectedValue(new Error('Database error'));

      await cardController.getById(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ['Database error']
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

      mockRequest.params = { id: cardId };
      mockRequest.body = updateData;
      mockValidateCard.mockReturnValue({ isValid: true, errors: [] });
      mockCardService.updateCard.mockResolvedValue(updatedCard);

      await cardController.update(mockRequest as Request, mockResponse as Response);

      expect(validateCard).toHaveBeenCalledWith(updateData);
      expect(mockCardService.updateCard).toHaveBeenCalledWith(cardId, updateData);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: updatedCard,
        message: "Carta atualizada com sucesso",
        errors: []
      });
    });

    it('deve retornar erro de validação na atualização', async () => {
      const cardId = 'card123';
      const updateData = {
        color: '',
        value: '',
        gameId: '',
        playerId: '',
        position: ''
      };

      mockRequest.params = { id: cardId };
      mockRequest.body = updateData;
      mockValidateCard.mockReturnValue({
        isValid: false,
        errors: ['Dados inválidos']
      });

      await cardController.update(mockRequest as Request, mockResponse as Response);

      expect(mockCardService.updateCard).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ['Dados inválidos']
      });
    });

    it('deve retornar 404 quando carta não encontrada para atualização', async () => {
      const cardId = 'nonexistent-card';
      const updateData = {
        color: 'BLUE' as const,
        value: 'THREE' as const,
        gameId: 'game123',
        playerId: 'player456',
        position: 'DISCARD' as const
      };

      mockRequest.params = { id: cardId };
      mockRequest.body = updateData;
      mockValidateCard.mockReturnValue({ isValid: true, errors: [] });
      
      const prismaError = new Error('Record not found');
      (prismaError as any).code = 'P2025';
      mockCardService.updateCard.mockRejectedValue(prismaError);

      await cardController.update(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Carta não encontrada",
        errors: []
      });
    });

    it('deve tratar erro interno do servidor na atualização', async () => {
      const cardId = 'card123';
      const updateData = {
        color: 'BLUE' as const,
        value: 'THREE' as const,
        gameId: 'game123',
        playerId: 'player456',
        position: 'DISCARD' as const
      };

      mockRequest.params = { id: cardId };
      mockRequest.body = updateData;
      mockValidateCard.mockReturnValue({ isValid: true, errors: [] });
      mockCardService.updateCard.mockRejectedValue(new Error('Database error'));

      await cardController.update(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ['Database error']
      });
    });
  });

  describe('delete', () => {
    it('deve deletar carta com sucesso', async () => {
      const cardId = 'card123';

      mockRequest.params = { id: cardId };
      mockCardService.deleteCard.mockResolvedValue();

      await cardController.delete(mockRequest as Request, mockResponse as Response);

      expect(mockCardService.deleteCard).toHaveBeenCalledWith(cardId);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: null,
        message: "Carta excluída com sucesso",
        errors: []
      });
    });

    it('deve retornar 404 quando carta não encontrada para deleção', async () => {
      const cardId = 'nonexistent-card';

      mockRequest.params = { id: cardId };
      
      const prismaError = new Error('Record not found');
      (prismaError as any).code = 'P2025';
      mockCardService.deleteCard.mockRejectedValue(prismaError);

      await cardController.delete(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Carta não encontrada",
        errors: []
      });
    });

    it('deve tratar erro interno do servidor na deleção', async () => {
      const cardId = 'card123';

      mockRequest.params = { id: cardId };
      mockCardService.deleteCard.mockRejectedValue(new Error('Database error'));

      await cardController.delete(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ['Database error']
      });
    });
  });
});
