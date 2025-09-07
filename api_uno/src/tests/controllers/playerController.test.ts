import { Request, Response } from "express";
import { PlayerController } from "../../controllers/playerController";

// Mock do PlayerService
jest.mock("../../services/playerService", () => ({
  PlayerService: jest.fn().mockImplementation(() => ({
    createPlayer: jest.fn(),
    getPlayerById: jest.fn(),
    updatePlayer: jest.fn(),
    deletePlayer: jest.fn(),
    getAllPlayers: jest.fn(),
  })),
}));

describe("PlayerController", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;
  let playerController: PlayerController;

  beforeEach(() => {
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    
    mockResponse = {
      json: mockJson,
      status: mockStatus,
    };
    
    playerController = new PlayerController();
  });

  describe("create", () => {
    beforeEach(() => {
      mockRequest = {
        body: {
          name: "Player 1",
          age: 25,
          email: "player1@example.com",
          username: "player1",
          password: "password123",
        },
      };
    });

    it("should create player successfully", async () => {
      const mockResult = {
        id: "player-123",
        name: "Player 1",
        age: 25,
        email: "player1@example.com",
        username: "player1",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockPlayerService = {
        createPlayer: jest.fn().mockResolvedValue(mockResult),
      };
      (playerController as any).playerService = mockPlayerService;

      await playerController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(201);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Jogador criado com sucesso",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockPlayerService = {
        createPlayer: jest.fn().mockRejectedValue(error),
      };
      (playerController as any).playerService = mockPlayerService;

      await playerController.create(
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
        params: { id: "player-123" },
      };
    });

    it("should get player by id successfully", async () => {
      const mockResult = {
        id: "player-123",
        name: "Player 1",
        age: 25,
        email: "player1@example.com",
        username: "player1",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockPlayerService = {
        getPlayerById: jest.fn().mockResolvedValue(mockResult),
      };
      (playerController as any).playerService = mockPlayerService;

      await playerController.getById(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Jogador encontrado",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockPlayerService = {
        getPlayerById: jest.fn().mockRejectedValue(error),
      };
      (playerController as any).playerService = mockPlayerService;

      await playerController.getById(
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
        params: { id: "player-123" },
        body: {
          name: "Updated Player",
          age: 30,
          email: "updated@example.com",
        },
      };
    });

    it("should update player successfully", async () => {
      const mockResult = {
        id: "player-123",
        name: "Updated Player",
        age: 30,
        email: "player1@example.com",
        username: "player1",
        password: "hashedPassword",
        updatedAt: new Date(),
      };

      const mockPlayerService = {
        updatePlayer: jest.fn().mockResolvedValue(mockResult),
      };
      (playerController as any).playerService = mockPlayerService;

      await playerController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Jogador atualizado com sucesso",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockPlayerService = {
        updatePlayer: jest.fn().mockRejectedValue(error),
      };
      (playerController as any).playerService = mockPlayerService;

      await playerController.update(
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
        params: { id: "player-123" },
      };
    });

    it("should delete player successfully", async () => {
      const mockPlayerService = {
        deletePlayer: jest.fn().mockResolvedValue(undefined),
      };
      (playerController as any).playerService = mockPlayerService;

      await playerController.delete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: null,
        message: "Jogador deletado com sucesso",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockPlayerService = {
        deletePlayer: jest.fn().mockRejectedValue(error),
      };
      (playerController as any).playerService = mockPlayerService;

      await playerController.delete(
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

  describe("getAll", () => {
    it("should get all players successfully", async () => {
      const mockResult = [
        {
          id: "player-123",
          name: "Player 1",
          age: 25,
          email: "player1@example.com",
        },
        {
          id: "player-456",
          name: "Player 2",
          age: 30,
          email: "player2@example.com",
        },
      ];

      const mockPlayerService = {
        getAllPlayers: jest.fn().mockResolvedValue(mockResult),
      };
      (playerController as any).playerService = mockPlayerService;

      await playerController.getAll(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Jogadores encontrados",
        errors: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      const mockPlayerService = {
        getAllPlayers: jest.fn().mockRejectedValue(error),
      };
      (playerController as any).playerService = mockPlayerService;

      await playerController.getAll(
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
