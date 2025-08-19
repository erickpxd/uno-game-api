import { Request, Response } from 'express';
import { ScoreController } from '../../controllers/scoreController';
import { ScoreService } from '../../services/scoreService';

// Mock do ScoreService
jest.mock('../../services/scoreService');
const MockScoreService = ScoreService as jest.MockedClass<typeof ScoreService>;

// Mock da função de validação
jest.mock('../../utils/validation');
import { validateScore } from '../../utils/validation';
const mockValidateScore = validateScore as jest.MockedFunction<typeof validateScore>;

describe('ScoreController', () => {
  let scoreController: ScoreController;
  let mockScoreService: jest.Mocked<ScoreService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mocks
    mockScoreService = new MockScoreService() as jest.Mocked<ScoreService>;
    MockScoreService.mockImplementation(() => mockScoreService);
    
    scoreController = new ScoreController();
    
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
    it('deve criar pontuação com sucesso', async () => {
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

      mockRequest.body = scoreData;
      mockValidateScore.mockReturnValue({ isValid: true, errors: [] });
      mockScoreService.createScore.mockResolvedValue(createdScore);

      await scoreController.create(mockRequest as Request, mockResponse as Response);

      expect(validateScore).toHaveBeenCalledWith(scoreData);
      expect(mockScoreService.createScore).toHaveBeenCalledWith(scoreData);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: createdScore,
        message: "Pontuação criada com sucesso",
        errors: []
      });
    });

    it('deve retornar erro de validação', async () => {
      const scoreData = {
        playerId: '',
        gameId: '',
        score: -1,
        position: -1
      };

      mockRequest.body = scoreData;
      mockValidateScore.mockReturnValue({
        isValid: false,
        errors: ['Player ID é obrigatório', 'Game ID é obrigatório', 'Score deve ser positivo']
      });

      await scoreController.create(mockRequest as Request, mockResponse as Response);

      expect(validateScore).toHaveBeenCalledWith(scoreData);
      expect(mockScoreService.createScore).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ['Player ID é obrigatório', 'Game ID é obrigatório', 'Score deve ser positivo']
      });
    });

    it('deve retornar erro quando player não existe', async () => {
      const scoreData = {
        playerId: 'nonexistent-player',
        gameId: 'game123',
        score: 150,
        position: 1
      };

      mockRequest.body = scoreData;
      mockValidateScore.mockReturnValue({ isValid: true, errors: [] });
      mockScoreService.createScore.mockRejectedValue(new Error('O jogador especificado não existe'));

      await scoreController.create(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "O jogador especificado não existe",
        errors: ['O jogador especificado não existe']
      });
    });

    it('deve retornar erro quando game não existe', async () => {
      const scoreData = {
        playerId: 'player123',
        gameId: 'nonexistent-game',
        score: 150,
        position: 1
      };

      mockRequest.body = scoreData;
      mockValidateScore.mockReturnValue({ isValid: true, errors: [] });
      mockScoreService.createScore.mockRejectedValue(new Error('O jogo especificado não existe'));

      await scoreController.create(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "O jogo especificado não existe",
        errors: ['O jogo especificado não existe']
      });
    });

    it('deve tratar erro interno do servidor', async () => {
      const scoreData = {
        playerId: 'player123',
        gameId: 'game123',
        score: 150,
        position: 1
      };

      mockRequest.body = scoreData;
      mockValidateScore.mockReturnValue({ isValid: true, errors: [] });
      mockScoreService.createScore.mockRejectedValue(new Error('Database error'));

      await scoreController.create(mockRequest as Request, mockResponse as Response);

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
    it('deve retornar pontuação por ID', async () => {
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

      mockRequest.params = { id: scoreId };
      mockScoreService.getScoreById.mockResolvedValue(score);

      await scoreController.getById(mockRequest as Request, mockResponse as Response);

      expect(mockScoreService.getScoreById).toHaveBeenCalledWith(scoreId);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: score,
        message: "Pontuação encontrada",
        errors: []
      });
    });

    it('deve retornar 404 quando pontuação não encontrada', async () => {
      const scoreId = 'nonexistent-score';

      mockRequest.params = { id: scoreId };
      mockScoreService.getScoreById.mockResolvedValue(null);

      await scoreController.getById(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Pontuação não encontrada",
        errors: []
      });
    });

    it('deve tratar erro interno do servidor', async () => {
      const scoreId = 'score123';

      mockRequest.params = { id: scoreId };
      mockScoreService.getScoreById.mockRejectedValue(new Error('Database error'));

      await scoreController.getById(mockRequest as Request, mockResponse as Response);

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
    it('deve atualizar pontuação com sucesso', async () => {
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

      mockRequest.params = { id: scoreId };
      mockRequest.body = updateData;
      mockValidateScore.mockReturnValue({ isValid: true, errors: [] });
      mockScoreService.updateScore.mockResolvedValue(updatedScore);

      await scoreController.update(mockRequest as Request, mockResponse as Response);

      expect(validateScore).toHaveBeenCalledWith(updateData);
      expect(mockScoreService.updateScore).toHaveBeenCalledWith(scoreId, updateData);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: updatedScore,
        message: "Pontuação atualizada com sucesso",
        errors: []
      });
    });

    it('deve retornar erro de validação na atualização', async () => {
      const scoreId = 'score123';
      const updateData = {
        playerId: '',
        gameId: '',
        score: -1,
        position: -1
      };

      mockRequest.params = { id: scoreId };
      mockRequest.body = updateData;
      mockValidateScore.mockReturnValue({
        isValid: false,
        errors: ['Player ID obrigatório', 'Score inválido']
      });

      await scoreController.update(mockRequest as Request, mockResponse as Response);

      expect(mockScoreService.updateScore).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ['Player ID obrigatório', 'Score inválido']
      });
    });

    it('deve retornar 404 quando pontuação não encontrada para atualização', async () => {
      const scoreId = 'nonexistent-score';
      const updateData = {
        playerId: 'player123',
        gameId: 'game123',
        score: 200,
        position: 2
      };

      mockRequest.params = { id: scoreId };
      mockRequest.body = updateData;
      mockValidateScore.mockReturnValue({ isValid: true, errors: [] });
      
      const prismaError = new Error('Record not found');
      (prismaError as any).code = 'P2025';
      mockScoreService.updateScore.mockRejectedValue(prismaError);

      await scoreController.update(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Pontuação não encontrada",
        errors: []
      });
    });

    it('deve tratar erro interno do servidor na atualização', async () => {
      const scoreId = 'score123';
      const updateData = {
        playerId: 'player123',
        gameId: 'game123',
        score: 200,
        position: 2
      };

      mockRequest.params = { id: scoreId };
      mockRequest.body = updateData;
      mockValidateScore.mockReturnValue({ isValid: true, errors: [] });
      mockScoreService.updateScore.mockRejectedValue(new Error('Database error'));

      await scoreController.update(mockRequest as Request, mockResponse as Response);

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
    it('deve deletar pontuação com sucesso', async () => {
      const scoreId = 'score123';

      mockRequest.params = { id: scoreId };
      mockScoreService.deleteScore.mockResolvedValue();

      await scoreController.delete(mockRequest as Request, mockResponse as Response);

      expect(mockScoreService.deleteScore).toHaveBeenCalledWith(scoreId);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: null,
        message: "Pontuação excluída com sucesso",
        errors: []
      });
    });

    it('deve retornar 404 quando pontuação não encontrada para deleção', async () => {
      const scoreId = 'nonexistent-score';

      mockRequest.params = { id: scoreId };
      
      const prismaError = new Error('Record not found');
      (prismaError as any).code = 'P2025';
      mockScoreService.deleteScore.mockRejectedValue(prismaError);

      await scoreController.delete(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Pontuação não encontrada",
        errors: []
      });
    });

    it('deve tratar erro interno do servidor na deleção', async () => {
      const scoreId = 'score123';

      mockRequest.params = { id: scoreId };
      mockScoreService.deleteScore.mockRejectedValue(new Error('Database error'));

      await scoreController.delete(mockRequest as Request, mockResponse as Response);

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
