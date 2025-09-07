import { Request, Response } from "express";
import { CardController } from "../../controllers/cardController";

// Mock do CardService
jest.mock("../../services/cardService", () => ({
  CardService: jest.fn().mockImplementation(() => ({
    createCard: jest.fn(),
    getCardById: jest.fn(),
    updateCard: jest.fn(),
    deleteCard: jest.fn(),
    getAllCards: jest.fn(),
  })),
}));

describe("CardController", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;
  let cardController: CardController;

  beforeEach(() => {
    mockJson = jest.fn().mockReturnThis();
    mockStatus = jest.fn().mockReturnThis();
    
    mockResponse = {
      json: mockJson,
      status: mockStatus,
    };
    
    cardController = new CardController();
  });

  describe("create", () => {
    beforeEach(() => {
      mockRequest = {
        body: {
          color: "RED",
          value: "FIVE",
          gameId: "game-123",
        },
      };
    });

    it("should create card successfully", async () => {
      const mockResult = {
        id: "card-123",
        color: "RED",
        value: "FIVE",
        gameId: "game-123",
        playerId: null,
        position: "DECK",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockCardService = {
        createCard: jest.fn().mockResolvedValue(mockResult),
      };
      (cardController as any).cardService = mockCardService;

      await cardController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(201);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Carta criada com sucesso",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockCardService = {
        createCard: jest.fn().mockRejectedValue(error),
      };
      (cardController as any).cardService = mockCardService;

      await cardController.create(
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
        params: { id: "card-123" },
      };
    });

    it("should get card by id successfully", async () => {
      const mockResult = {
        id: "card-123",
        color: "RED",
        value: "FIVE",
        gameId: "game-123",
        playerId: null,
        position: "DECK",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockCardService = {
        getCardById: jest.fn().mockResolvedValue(mockResult),
      };
      (cardController as any).cardService = mockCardService;

      await cardController.getById(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Carta encontrada",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockCardService = {
        getCardById: jest.fn().mockRejectedValue(error),
      };
      (cardController as any).cardService = mockCardService;

      await cardController.getById(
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
        params: { id: "card-123" },
        body: {
          color: "BLUE",
          value: "SEVEN",
          gameId: "game-123",
        },
      };
    });

    it("should update card successfully", async () => {
      const mockResult = {
        id: "card-123",
        color: "BLUE",
        value: "SEVEN",
        gameId: "game-123",
        playerId: null,
        position: "DECK",
        updatedAt: new Date(),
      };

      const mockCardService = {
        updateCard: jest.fn().mockResolvedValue(mockResult),
      };
      (cardController as any).cardService = mockCardService;

      await cardController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Carta atualizada com sucesso",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockCardService = {
        updateCard: jest.fn().mockRejectedValue(error),
      };
      (cardController as any).cardService = mockCardService;

      await cardController.update(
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
        params: { id: "card-123" },
      };
    });

    it("should delete card successfully", async () => {
      const mockCardService = {
        deleteCard: jest.fn().mockResolvedValue(undefined),
      };
      (cardController as any).cardService = mockCardService;

      await cardController.delete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: null,
        message: "Carta excluída com sucesso",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockCardService = {
        deleteCard: jest.fn().mockRejectedValue(error),
      };
      (cardController as any).cardService = mockCardService;

      await cardController.delete(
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
