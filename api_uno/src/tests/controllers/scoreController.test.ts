import { Request, Response } from "express";
import { ScoreController } from "../../controllers/scoreController";

// Mock do ScoreService
jest.mock("../../services/scoreService", () => ({
  ScoreService: jest.fn().mockImplementation(() => ({
    createScore: jest.fn(),
    getScoreById: jest.fn(),
    updateScore: jest.fn(),
    deleteScore: jest.fn(),
    getAllScores: jest.fn(),
  })),
}));

describe("ScoreController", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;
  let scoreController: ScoreController;

  beforeEach(() => {
    mockJson = jest.fn().mockReturnThis();
    mockStatus = jest.fn().mockReturnThis();
    
    mockResponse = {
      json: mockJson,
      status: mockStatus,
    };
    
    scoreController = new ScoreController();
  });

  describe("create", () => {
    beforeEach(() => {
      mockRequest = {
        body: {
          playerId: "player-123",
          gameId: "game-123",
          score: 100,
          position: 1,
        },
      };
    });

    it("should create score successfully", async () => {
      const mockResult = {
        id: "score-123",
        playerId: "player-123",
        gameId: "game-123",
        score: 100,
        position: 1,
        timestamp: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockScoreService = {
        createScore: jest.fn().mockResolvedValue(mockResult),
      };
      (scoreController as any).scoreService = mockScoreService;

      await scoreController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(201);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Pontuação criada com sucesso",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockScoreService = {
        createScore: jest.fn().mockRejectedValue(error),
      };
      (scoreController as any).scoreService = mockScoreService;

      await scoreController.create(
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
        params: { id: "score-123" },
      };
    });

    it("should get score by id successfully", async () => {
      const mockResult = {
        id: "score-123",
        playerId: "player-123",
        gameId: "game-123",
        score: 100,
        position: 1,
        timestamp: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockScoreService = {
        getScoreById: jest.fn().mockResolvedValue(mockResult),
      };
      (scoreController as any).scoreService = mockScoreService;

      await scoreController.getById(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Pontuação encontrada",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockScoreService = {
        getScoreById: jest.fn().mockRejectedValue(error),
      };
      (scoreController as any).scoreService = mockScoreService;

      await scoreController.getById(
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
        params: { id: "score-123" },
        body: {
          playerId: "player-123",
          gameId: "game-123",
          score: 150,
          position: 2,
        },
      };
    });

    it("should update score successfully", async () => {
      const mockResult = {
        id: "score-123",
        playerId: "player-123",
        gameId: "game-123",
        score: 150,
        position: 2,
        timestamp: new Date(),
        updatedAt: new Date(),
      };

      const mockScoreService = {
        updateScore: jest.fn().mockResolvedValue(mockResult),
      };
      (scoreController as any).scoreService = mockScoreService;

      await scoreController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Pontuação atualizada com sucesso",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockScoreService = {
        updateScore: jest.fn().mockRejectedValue(error),
      };
      (scoreController as any).scoreService = mockScoreService;

      await scoreController.update(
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
        params: { id: "score-123" },
      };
    });

    it("should delete score successfully", async () => {
      const mockScoreService = {
        deleteScore: jest.fn().mockResolvedValue(undefined),
      };
      (scoreController as any).scoreService = mockScoreService;

      await scoreController.delete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: null,
        message: "Pontuação excluída com sucesso",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockScoreService = {
        deleteScore: jest.fn().mockRejectedValue(error),
      };
      (scoreController as any).scoreService = mockScoreService;

      await scoreController.delete(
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
