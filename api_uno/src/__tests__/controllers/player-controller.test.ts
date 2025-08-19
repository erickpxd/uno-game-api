import { Request, Response } from 'express';
import { PlayerController } from '../../controllers/playerController';
import { PlayerService } from '../../services/playerService';

// Mock do PlayerService
jest.mock('../../services/playerService');
const MockPlayerService = PlayerService as jest.MockedClass<typeof PlayerService>;

// Mock das funções de validação
jest.mock('../../utils/validation');
jest.mock('../../utils/functional-validation');

import { validatePlayer } from '../../utils/validation';
import { validatePlayerPipeline, validatePlayerWithErrors, processPlayerData } from '../../utils/functional-validation';

const mockValidatePlayer = validatePlayer as jest.MockedFunction<typeof validatePlayer>;
const mockValidatePlayerPipeline = validatePlayerPipeline as jest.MockedFunction<typeof validatePlayerPipeline>;
const mockValidatePlayerWithErrors = validatePlayerWithErrors as jest.MockedFunction<typeof validatePlayerWithErrors>;
const mockProcessPlayerData = processPlayerData as jest.MockedFunction<typeof processPlayerData>;

describe('PlayerController', () => {
  let playerController: PlayerController;
  let mockPlayerService: jest.Mocked<PlayerService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let consoleLogSpy: jest.SpyInstance;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mocks
    mockPlayerService = new MockPlayerService() as jest.Mocked<PlayerService>;
    MockPlayerService.mockImplementation(() => mockPlayerService);
    
    playerController = new PlayerController();
    
    mockRequest = {
      body: {},
      params: {}
    };
    
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    // Mock console methods
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  describe('getAll', () => {
    it('deve retornar todos os jogadores com sucesso', async () => {
      const players = [
        {
          id: 'player1',
          name: 'Player 1',
          age: 25,
          email: 'player1@email.com',
          username: 'player1',
          password: 'hashed',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'player2',
          name: 'Player 2',
          age: 30,
          email: 'player2@email.com',
          username: 'player2',
          password: 'hashed',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockPlayerService.getAllPlayers.mockResolvedValue(players);

      await playerController.getAll(mockRequest as Request, mockResponse as Response);

      expect(mockPlayerService.getAllPlayers).toHaveBeenCalled();
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: players,
        message: "Jogadores encontrados",
        errors: []
      });
    });

    it('deve tratar erro interno do servidor', async () => {
      mockPlayerService.getAllPlayers.mockRejectedValue(new Error('Database error'));

      await playerController.getAll(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ['Database error']
      });
    });
  });

  describe('create', () => {
    it('deve criar jogador com sucesso', async () => {
      const playerData = {
        name: 'Test Player',
        age: 25,
        email: 'test@email.com',
        username: 'testplayer',
        password: 'password123'
      };

      const createdPlayer = {
        id: 'player123',
        ...playerData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRequest.body = playerData;
      mockValidatePlayer.mockReturnValue({ isValid: true, errors: [] });
      mockPlayerService.createPlayer.mockResolvedValue(createdPlayer);

      await playerController.create(mockRequest as Request, mockResponse as Response);

      expect(validatePlayer).toHaveBeenCalledWith(playerData);
      expect(mockPlayerService.createPlayer).toHaveBeenCalledWith(playerData);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: createdPlayer,
        message: "Jogador criado com sucesso",
        errors: []
      });
    });

    it('deve retornar erro de validação', async () => {
      const playerData = {
        name: '',
        age: -1,
        email: 'invalid-email',
        username: '',
        password: '123'
      };

      mockRequest.body = playerData;
      mockValidatePlayer.mockReturnValue({
        isValid: false,
        errors: ['Nome é obrigatório', 'Idade deve ser positiva', 'Email inválido']
      });

      await playerController.create(mockRequest as Request, mockResponse as Response);

      expect(validatePlayer).toHaveBeenCalledWith(playerData);
      expect(mockPlayerService.createPlayer).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ['Nome é obrigatório', 'Idade deve ser positiva', 'Email inválido']
      });
    });

    it('deve tratar erro interno do servidor', async () => {
      const playerData = {
        name: 'Test Player',
        age: 25,
        email: 'test@email.com',
        username: 'testplayer',
        password: 'password123'
      };

      mockRequest.body = playerData;
      mockValidatePlayer.mockReturnValue({ isValid: true, errors: [] });
      mockPlayerService.createPlayer.mockRejectedValue(new Error('Database error'));

      await playerController.create(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ['Database error']
      });
    });
  });

  describe('createWithMonad', () => {
    it('deve criar jogador com Result Monad com sucesso', async () => {
      const playerData = {
        name: 'Test Player',
        age: 25,
        email: 'test@email.com',
        username: 'testplayer'
      };

      const mockResult = {
        isFailure: () => false,
        fold: (successFn: Function, errorFn: Function) => successFn(playerData)
      };

      mockRequest.body = playerData;
      mockValidatePlayerPipeline.mockReturnValue(mockResult as any);

      await playerController.createWithMonad(mockRequest as Request, mockResponse as Response);

      expect(validatePlayerPipeline).toHaveBeenCalledWith(playerData);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: "🎉 Jogador criado com sucesso usando Result Monad! (Pipeline Funcional)"
        })
      );
    });

    it('deve retornar erro de validação com Result Monad', async () => {
      const playerData = { name: '', age: -1 };
      const errorMessage = 'Dados inválidos';

      const mockResult = {
        isFailure: () => true,
        getError: () => errorMessage
      };

      mockRequest.body = playerData;
      mockValidatePlayerPipeline.mockReturnValue(mockResult as any);

      await playerController.createWithMonad(mockRequest as Request, mockResponse as Response);

      expect(validatePlayerPipeline).toHaveBeenCalledWith(playerData);
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro de validação",
        errors: [errorMessage]
      });
    });

    it('deve tratar erro quando fold retorna null', async () => {
      const playerData = { name: 'Test', age: 25 };

      const mockResult = {
        isFailure: () => false,
        fold: (successFn: Function, errorFn: Function) => null
      };

      mockRequest.body = playerData;
      mockValidatePlayerPipeline.mockReturnValue(mockResult as any);

      await playerController.createWithMonad(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro inesperado na validação",
        errors: []
      });
    });
  });

  describe('createWithErrorAccumulation', () => {
    it('deve criar jogador com acúmulo de erros com sucesso', async () => {
      const playerData = {
        name: 'Test Player',
        age: 25,
        email: 'test@email.com',
        username: 'testplayer'
      };

      mockRequest.body = playerData;
      mockValidatePlayerWithErrors.mockReturnValue({
        isValid: true,
        errors: [],
        data: playerData
      });

      await playerController.createWithErrorAccumulation(mockRequest as Request, mockResponse as Response);

      expect(validatePlayerWithErrors).toHaveBeenCalledWith(playerData);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: "✅ Jogador criado com validação funcional! (Acúmulo de Erros)"
        })
      );
    });

    it('deve retornar múltiplos erros', async () => {
      const playerData = { name: '', age: -1, email: 'invalid' };
      const errors = ['Nome obrigatório', 'Idade inválida', 'Email inválido'];

      mockRequest.body = playerData;
      mockValidatePlayerWithErrors.mockReturnValue({
        isValid: false,
        errors,
        data: null
      });

      await playerController.createWithErrorAccumulation(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "❌ Múltiplos erros encontrados",
        errors
      });
    });
  });

  describe('createWithTransformation', () => {
    it('deve criar jogador com transformações avançadas', async () => {
      const playerData = { name: 'Test Player', age: 25, email: 'test@email.com' };
      const processedData = {
        name: 'Test Player',
        age: 25,
        email: 'test@email.com',
        username: 'testplayer',
        displayName: 'Test Player',
        category: 'adult',
        isAdult: true,
        emailDomain: 'email.com',
        createdAt: new Date()
      };

      const mockResult = {
        isFailure: () => false,
        fold: (successFn: Function, errorFn: Function) => successFn(processedData)
      };

      mockRequest.body = playerData;
      mockProcessPlayerData.mockReturnValue(mockResult as any);

      await playerController.createWithTransformation(mockRequest as Request, mockResponse as Response);

      expect(processPlayerData).toHaveBeenCalledWith(playerData);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: "🚀 Jogador criado e processado com Result Monad! (Transformações Avançadas)"
        })
      );
    });

    it('deve retornar erro de transformação', async () => {
      const playerData = { name: '', age: -1 };
      const errorMessage = 'Erro na transformação';

      const mockResult = {
        isFailure: () => true,
        getError: () => errorMessage
      };

      mockRequest.body = playerData;
      mockProcessPlayerData.mockReturnValue(mockResult as any);

      await playerController.createWithTransformation(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro de validação",
        errors: [errorMessage]
      });
    });
  });

  describe('getById', () => {
    it('deve retornar jogador por ID', async () => {
      const playerId = 'player123';
      const player = {
        id: playerId,
        name: 'Test Player',
        age: 25,
        email: 'test@email.com',
        username: 'testplayer',
        password: 'hashed',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRequest.params = { id: playerId };
      mockPlayerService.getPlayerById.mockResolvedValue(player);

      await playerController.getById(mockRequest as Request, mockResponse as Response);

      expect(mockPlayerService.getPlayerById).toHaveBeenCalledWith(playerId);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: player,
        message: "Jogador encontrado",
        errors: []
      });
    });

    it('deve retornar 404 quando jogador não encontrado', async () => {
      const playerId = 'nonexistent';

      mockRequest.params = { id: playerId };
      mockPlayerService.getPlayerById.mockResolvedValue(null);

      await playerController.getById(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Jogador não encontrado",
        errors: []
      });
    });
  });

  describe('update', () => {
    it('deve atualizar jogador com sucesso', async () => {
      const playerId = 'player123';
      const updateData = {
        name: 'Updated Player',
        age: 30,
        email: 'updated@email.com',
        username: 'updatedplayer',
        password: 'newpassword'
      };

      const updatedPlayer = {
        id: playerId,
        ...updateData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRequest.params = { id: playerId };
      mockRequest.body = updateData;
      mockValidatePlayer.mockReturnValue({ isValid: true, errors: [] });
      mockPlayerService.updatePlayer.mockResolvedValue(updatedPlayer);

      await playerController.update(mockRequest as Request, mockResponse as Response);

      expect(validatePlayer).toHaveBeenCalledWith(updateData);
      expect(mockPlayerService.updatePlayer).toHaveBeenCalledWith(playerId, updateData);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: updatedPlayer,
        message: "Jogador atualizado com sucesso",
        errors: []
      });
    });

    it('deve retornar erro de validação na atualização', async () => {
      const playerId = 'player123';
      const updateData = { name: '', age: -1 };

      mockRequest.params = { id: playerId };
      mockRequest.body = updateData;
      mockValidatePlayer.mockReturnValue({
        isValid: false,
        errors: ['Nome obrigatório', 'Idade inválida']
      });

      await playerController.update(mockRequest as Request, mockResponse as Response);

      expect(mockPlayerService.updatePlayer).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ['Nome obrigatório', 'Idade inválida']
      });
    });
  });

  describe('delete', () => {
    it('deve deletar jogador com sucesso', async () => {
      const playerId = 'player123';

      mockRequest.params = { id: playerId };
      mockPlayerService.deletePlayer.mockResolvedValue();

      await playerController.delete(mockRequest as Request, mockResponse as Response);

      expect(mockPlayerService.deletePlayer).toHaveBeenCalledWith(playerId);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: null,
        message: "Jogador deletado com sucesso",
        errors: []
      });
    });

    it('deve tratar erro na deleção', async () => {
      const playerId = 'player123';

      mockRequest.params = { id: playerId };
      mockPlayerService.deletePlayer.mockRejectedValue(new Error('Player not found'));

      await playerController.delete(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ['Player not found']
      });
    });
  });

  describe('Casos de erro específicos para 100% cobertura', () => {
    describe('update - erro interno', () => {
      it('deve tratar erro interno na atualização', async () => {
        const playerId = 'player123';
        const updateData = {
          name: 'Updated Player',
          age: 30,
          email: 'updated@email.com'
        };

        mockRequest.params = { id: playerId };
        mockRequest.body = updateData;
        mockValidatePlayer.mockReturnValue({ isValid: true, errors: [] });
        mockPlayerService.updatePlayer.mockRejectedValue(new Error('Database error'));

        await playerController.update(mockRequest as Request, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(500);
        expect(mockResponse.json).toHaveBeenCalledWith({
          success: false,
          data: null,
          message: "Erro interno do servidor",
          errors: ['Database error']
        });
      });
    });

    describe('getById - erro interno', () => {
      it('deve tratar erro interno no getById', async () => {
        const playerId = 'player123';

        mockRequest.params = { id: playerId };
        mockPlayerService.getPlayerById.mockRejectedValue(new Error('Database error'));

        await playerController.getById(mockRequest as Request, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(500);
        expect(mockResponse.json).toHaveBeenCalledWith({
          success: false,
          data: null,
          message: "Erro interno do servidor",
          errors: ['Database error']
        });
      });
    });

    describe('createWithMonad - casos não cobertos', () => {
      it('deve tratar erro quando validatedData é null (linha 84)', async () => {
        const playerData = { name: 'Test', age: 25, email: 'test@email.com' };
        
        // Mock do Result que é sucesso mas retorna null no fold
        const mockResult = {
          isFailure: jest.fn().mockReturnValue(false),
          fold: jest.fn().mockImplementation((successFn, errorFn) => null) // Retorna null
        };
        
        mockRequest.body = playerData;
        mockValidatePlayerPipeline.mockReturnValue(mockResult as any);

        await playerController.createWithMonad(mockRequest as Request, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
          success: false,
          data: null,
          message: "Erro inesperado na validação",
          errors: []
        });
      });

      it('deve tratar erro interno no createWithMonad (linhas 109-110)', async () => {
        const playerData = { name: 'Test', age: 25, email: 'test@email.com' };
        
        mockRequest.body = playerData;
        mockValidatePlayerPipeline.mockImplementation(() => {
          throw new Error('Validation error');
        });

        await playerController.createWithMonad(mockRequest as Request, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(500);
        expect(mockResponse.json).toHaveBeenCalledWith({
          success: false,
          data: null,
          message: "Erro interno",
          errors: ['Validation error']
        });
      });
    });

    describe('createWithErrorAccumulation - casos não cobertos', () => {
      it('deve tratar erro interno no createWithErrorAccumulation (linhas 144-145)', async () => {
        const playerData = { name: 'Test', age: 25, email: 'test@email.com' };
        
        mockRequest.body = playerData;
        mockValidatePlayerWithErrors.mockImplementation(() => {
          throw new Error('Validation error');
        });

        await playerController.createWithErrorAccumulation(mockRequest as Request, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(500);
        expect(mockResponse.json).toHaveBeenCalledWith({
          success: false,
          data: null,
          message: "Erro interno",
          errors: ['Validation error']
        });
      });
    });

    describe('createWithTransformation - casos não cobertos', () => {
      it('deve tratar erro quando processedData é null (linha 170)', async () => {
        const playerData = { name: 'Test', age: 25, email: 'test@email.com' };
        
        // Mock do Result que é sucesso mas retorna null no fold
        const mockResult = {
          isFailure: jest.fn().mockReturnValue(false),
          fold: jest.fn().mockImplementation((successFn, errorFn) => null) // Retorna null
        };
        
        mockRequest.body = playerData;
        mockProcessPlayerData.mockReturnValue(mockResult as any);

        await playerController.createWithTransformation(mockRequest as Request, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
          success: false,
          data: null,
          message: "Erro inesperado no processamento",
          errors: []
        });
      });

      it('deve tratar erro interno no createWithTransformation (linhas 214-215)', async () => {
        const playerData = { name: 'Test', age: 25, email: 'test@email.com' };
        
        mockRequest.body = playerData;
        mockProcessPlayerData.mockImplementation(() => {
          throw new Error('Processing error');
        });

        await playerController.createWithTransformation(mockRequest as Request, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(500);
        expect(mockResponse.json).toHaveBeenCalledWith({
          success: false,
          data: null,
          message: "Erro interno",
          errors: ['Processing error']
        });
      });
    });
  });
});
