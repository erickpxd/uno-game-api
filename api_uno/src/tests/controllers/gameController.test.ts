import { Request, Response } from "express";
import { GameController } from "../../controllers/gameController";

// Mock do GameService
jest.mock("../../services/gameService", () => ({
  GameService: jest.fn().mockImplementation(() => ({
    createGame: jest.fn(),
    getGameById: jest.fn(),
    updateGame: jest.fn(),
    deleteGame: jest.fn(),
  })),
}));

describe("GameController", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;
  let gameController: GameController;

  beforeEach(() => {
    mockJson = jest.fn().mockReturnThis();
    mockStatus = jest.fn().mockReturnThis();
    
    mockResponse = {
      json: mockJson,
      status: mockStatus,
    };
    
    gameController = new GameController();
  });

  describe("create", () => {
    beforeEach(() => {
      mockRequest = {
        body: {
          title: "UNO Game",
          status: "WAITING",
          maxPlayers: 4,
        },
      };
    });

    it("should create game successfully", async () => {
      const mockResult = {
        id: "game-123",
        title: "UNO Game",
        status: "WAITING",
        maxPlayers: 4,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock the private gameService
      const mockGameService = {
        createGame: jest.fn().mockResolvedValue(mockResult),
      };
      (gameController as any).gameService = mockGameService;

      await gameController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(201);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Jogo criado com sucesso",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockGameService = {
        createGame: jest.fn().mockRejectedValue(error),
      };
      (gameController as any).gameService = mockGameService;

      await gameController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ["Service error"],
      });
    });
  });

  describe("getById", () => {
    beforeEach(() => {
      mockRequest = {
        params: { id: "game-123" },
      };
    });

    it("should get game by id successfully", async () => {
      const mockResult = {
        id: "game-123",
        title: "UNO Game",
        status: "WAITING",
        maxPlayers: 4,
        cards: [],
        scores: [],
      };

      const mockGameService = {
        getGameById: jest.fn().mockResolvedValue(mockResult),
      };
      (gameController as any).gameService = mockGameService;

      await gameController.getById(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Jogo encontrado",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockGameService = {
        getGameById: jest.fn().mockRejectedValue(error),
      };
      (gameController as any).gameService = mockGameService;

      await gameController.getById(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ["Service error"],
      });
    });
  });

  describe("update", () => {
    beforeEach(() => {
      mockRequest = {
        params: { id: "game-123" },
        body: {
          title: "Updated UNO Game",
          status: "ACTIVE",
          maxPlayers: 4,
        },
      };
    });

    it("should update game successfully", async () => {
      const mockResult = {
        id: "game-123",
        title: "Updated UNO Game",
        status: "ACTIVE",
        maxPlayers: 4,
        updatedAt: new Date(),
      };

      const mockGameService = {
        updateGame: jest.fn().mockResolvedValue(mockResult),
      };
      (gameController as any).gameService = mockGameService;

      await gameController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Jogo atualizado com sucesso",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockGameService = {
        updateGame: jest.fn().mockRejectedValue(error),
      };
      (gameController as any).gameService = mockGameService;

      await gameController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ["Service error"],
      });
    });
  });

  describe("delete", () => {
    beforeEach(() => {
      mockRequest = {
        params: { id: "game-123" },
      };
    });

    it("should delete game successfully", async () => {
      const mockGameService = {
        deleteGame: jest.fn().mockResolvedValue(undefined),
      };
      (gameController as any).gameService = mockGameService;

      await gameController.delete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: null,
        message: "Jogo excluído com sucesso",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockGameService = {
        deleteGame: jest.fn().mockRejectedValue(error),
      };
      (gameController as any).gameService = mockGameService;

      await gameController.delete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ["Service error"],
      });
    });
  });
});
