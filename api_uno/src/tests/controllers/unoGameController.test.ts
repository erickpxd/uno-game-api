import { Request, Response } from "express";
import { UnoGameController } from "../../controllers/unoGameController";
import { UnoGameService } from "../../services/unoGameService";

jest.mock("../../services/unoGameService");

describe("UnoGameController", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;
  let unoGameController: UnoGameController;

  beforeEach(() => {
    mockJson = jest.fn().mockReturnThis();
    mockStatus = jest.fn().mockReturnThis();
    mockResponse = { json: mockJson, status: mockStatus };
    unoGameController = new UnoGameController();
  });

  describe("dealCards", () => {
    beforeEach(() => {
      mockRequest = {
        params: { gameId: "game-123" },
        body: {
          players: ["Player1", "Player2", "Player3"],
          cardsPerPlayer: 7,
        },
      };
    });

    it("should deal cards successfully", async () => {
      const mockResult = {
        message: "Cards dealt successfully.",
        players: {
          Player1: ["Red 3", "Blue Skip"],
          Player2: ["Yellow Reverse", "Red 5"],
          Player3: ["Green Skip", "Wild Draw Four"],
        },
      };

      (UnoGameService.dealCards as jest.Mock).mockResolvedValue(mockResult);

      await unoGameController.dealCards(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Cartas distribuídas com sucesso",
        errors: [],
      });
    });

    it("should handle missing gameId", async () => {
      mockRequest.params = {};

      await unoGameController.dealCards(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["gameId é obrigatório"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      (UnoGameService.dealCards as jest.Mock).mockRejectedValue(error);

      await unoGameController.dealCards(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro ao distribuir cartas",
        errors: ["Service error"],
      });
    });
  });

  describe("playCard", () => {
    beforeEach(() => {
      mockRequest = {
        params: { gameId: "game-123" },
        body: {
          player: "Player1",
          cardPlayed: "Green 7",
        },
      };
    });

    it("should play card successfully", async () => {
      const mockResult = {
        success: true,
        message: "Card played successfully.",
        nextPlayer: "Player2",
      };

      (UnoGameService.playCard as jest.Mock).mockResolvedValue(mockResult);

      await unoGameController.playCard(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Carta jogada com sucesso",
        errors: [],
      });
    });

    it("should handle missing gameId", async () => {
      mockRequest.params = {};

      await unoGameController.playCard(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["gameId é obrigatório"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Invalid card");
      (UnoGameService.playCard as jest.Mock).mockRejectedValue(error);

      await unoGameController.playCard(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro ao jogar carta",
        errors: ["Invalid card"],
      });
    });
  });

  describe("drawCard", () => {
    beforeEach(() => {
      mockRequest = {
        params: { gameId: "game-123" },
        body: { player: "Player1" },
      };
    });

    it("should draw card successfully", async () => {
      const mockResult = {
        message: "Player1 drew a card from the deck.",
        cardDrawn: "Green Reverse",
      };

      (UnoGameService.drawCard as jest.Mock).mockResolvedValue(mockResult);

      await unoGameController.drawCard(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Carta comprada com sucesso",
        errors: [],
      });
    });

    it("should handle missing gameId", async () => {
      mockRequest.params = {};

      await unoGameController.drawCard(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["gameId é obrigatório"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      (UnoGameService.drawCard as jest.Mock).mockRejectedValue(error);

      await unoGameController.drawCard(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro ao comprar carta",
        errors: ["Service error"],
      });
    });
  });

  describe("sayUno", () => {
    beforeEach(() => {
      mockRequest = {
        params: { gameId: "game-123" },
        body: {
          player: "Player1",
          action: "Say UNO",
        },
      };
    });

    it("should say UNO successfully", async () => {
      const mockResult = {
        message: "Player1 said UNO successfully.",
      };

      (UnoGameService.sayUno as jest.Mock).mockResolvedValue(mockResult);

      await unoGameController.sayUno(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "UNO dito com sucesso",
        errors: [],
      });
    });

    it("should handle missing gameId", async () => {
      mockRequest.params = {};

      await unoGameController.sayUno(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["gameId é obrigatório"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      (UnoGameService.sayUno as jest.Mock).mockRejectedValue(error);

      await unoGameController.sayUno(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro ao dizer UNO",
        errors: ["Service error"],
      });
    });
  });

  describe("challengePlayer", () => {
    beforeEach(() => {
      mockRequest = {
        params: { gameId: "game-123" },
        body: {
          challenger: "Player2",
          challengedPlayer: "Player1",
        },
      };
    });

    it("should challenge player successfully", async () => {
      const mockResult = {
        success: true,
        message:
          "Challenge successful. Player1 forgot to say UNO and draws 2 cards.",
        nextPlayer: "Player3",
      };

      (UnoGameService.challengePlayer as jest.Mock).mockResolvedValue(
        mockResult
      );

      await unoGameController.challengePlayer(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Desafio realizado com sucesso",
        errors: [],
      });
    });

    it("should handle missing gameId", async () => {
      mockRequest.params = {};

      await unoGameController.challengePlayer(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["gameId é obrigatório"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Challenge failed");
      (UnoGameService.challengePlayer as jest.Mock).mockRejectedValue(error);

      await unoGameController.challengePlayer(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro ao desafiar jogador",
        errors: ["Challenge failed"],
      });
    });
  });

  describe("endPlayerTurn", () => {
    beforeEach(() => {
      mockRequest = {
        params: { gameId: "game-123" },
        body: { player: "Player1" },
      };
    });

    it("should end player turn successfully", async () => {
      const mockResult = {
        message: "Player1 played Blue 5. Turn ended.",
      };

      (UnoGameService.endPlayerTurn as jest.Mock).mockResolvedValue(mockResult);

      await unoGameController.endPlayerTurn(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Turno finalizado com sucesso",
        errors: [],
      });
    });

    it("should handle missing gameId", async () => {
      mockRequest.params = {};

      await unoGameController.endPlayerTurn(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["gameId é obrigatório"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      (UnoGameService.endPlayerTurn as jest.Mock).mockRejectedValue(error);

      await unoGameController.endPlayerTurn(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro ao finalizar turno",
        errors: ["Service error"],
      });
    });
  });

  describe("checkGameEnd", () => {
    beforeEach(() => {
      mockRequest = {
        params: { gameId: "game-123" },
      };
    });

    it("should check game end successfully", async () => {
      const mockResult = {
        message: "Player2 has won the game!",
        scores: {
          Player1: 5,
          Player2: 0,
          Player3: 10,
        },
      };

      (UnoGameService.checkGameEnd as jest.Mock).mockResolvedValue(mockResult);

      await unoGameController.checkGameEnd(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Jogo finalizado",
        errors: [],
      });
    });

    it("should handle missing gameId", async () => {
      mockRequest.params = {};

      await unoGameController.checkGameEnd(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["gameId é obrigatório"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      (UnoGameService.checkGameEnd as jest.Mock).mockRejectedValue(error);

      await unoGameController.checkGameEnd(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro ao verificar fim do jogo",
        errors: ["Service error"],
      });
    });
  });

  describe("getGameStatus", () => {
    beforeEach(() => {
      mockRequest = {
        params: { gameId: "game-123" },
      };
    });

    it("should get game status successfully", async () => {
      const mockResult = {
        gameId: "game-123",
        currentPlayer: "Player1",
        direction: "CLOCKWISE",
        status: "ACTIVE",
        topCard: "Green 7",
        hands: {
          Player1: ["Red 3", "Blue Skip"],
          Player2: ["Yellow Reverse", "Red 5"],
          Player3: ["Green Skip", "Wild Draw Four"],
        },
        turnHistory: [
          { player: "Player1", action: "Played Green 7" },
          { player: "Player2", action: "Drew a card" },
        ],
        turnNumber: undefined,
      };

      (UnoGameService.getGameState as jest.Mock).mockResolvedValue(mockResult);

      await unoGameController.getGameStatus(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: {
          gameId: "game-123",
          status: "ACTIVE",
          currentPlayer: mockResult.currentPlayer,
          direction: "CLOCKWISE",
          topCard: mockResult.topCard,
          hands: mockResult.hands,
          turnHistory: mockResult.turnHistory,
          turnNumber: undefined,
        },
        message: "Status do jogo obtido com sucesso",
        errors: [],
      });
    });

    it("should handle missing gameId", async () => {
      mockRequest.params = {};

      await unoGameController.getGameStatus(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["gameId é obrigatório"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      (UnoGameService.getGameState as jest.Mock).mockRejectedValue(error);

      await unoGameController.getGameStatus(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro ao obter status do jogo",
        errors: ["Service error"],
      });
    });
  });

  describe("getPlayerHand", () => {
    beforeEach(() => {
      mockRequest = {
        params: { gameId: "game-123", playerId: "Player1" },
      };
    });

    it("should get player hand successfully", async () => {
      const mockResult = {
        player: "Player1",
        hand: ["Red 3", "Blue Skip", "Green 7"],
      };

      (UnoGameService.getPlayerHand as jest.Mock).mockResolvedValue(mockResult);

      await unoGameController.getPlayerHand(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Mão do jogador obtida com sucesso",
        errors: [],
      });
    });

    it("should handle missing gameId", async () => {
      mockRequest.params = { playerId: "Player1" };

      await unoGameController.getPlayerHand(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["gameId é obrigatório"],
      });
    });

    it("should handle missing playerId", async () => {
      mockRequest.params = { gameId: "game-123" };

      await unoGameController.getPlayerHand(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["playerId é obrigatório"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      (UnoGameService.getPlayerHand as jest.Mock).mockRejectedValue(error);

      await unoGameController.getPlayerHand(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro ao obter mão do jogador",
        errors: ["Service error"],
      });
    });
  });

  describe("getGameHistory", () => {
    beforeEach(() => {
      mockRequest = {
        params: { gameId: "game-123" },
      };
    });

    it("should get game history successfully", async () => {
      const mockResult = {
        history: [
          { player: "Player1", action: "Played Red 3" },
          { player: "Player2", action: "Drew a card" },
          { player: "Player3", action: "Skipped turn" },
        ],
      };

      (UnoGameService.getGameHistory as jest.Mock).mockResolvedValue(
        mockResult
      );

      await unoGameController.getGameHistory(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Histórico do jogo obtido com sucesso",
        errors: [],
      });
    });

    it("should handle missing gameId", async () => {
      mockRequest.params = {};

      await unoGameController.getGameHistory(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["gameId é obrigatório"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      (UnoGameService.getGameHistory as jest.Mock).mockRejectedValue(error);

      await unoGameController.getGameHistory(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro ao obter histórico do jogo",
        errors: ["Service error"],
      });
    });
  });

  describe("getCurrentScores", () => {
    beforeEach(() => {
      mockRequest = {
        params: { gameId: "game-123" },
      };
    });

    it("should get current scores successfully", async () => {
      const mockResult = {
        scores: {
          Player1: 15,
          Player2: 5,
          Player3: 10,
        },
      };

      (UnoGameService.getCurrentScores as jest.Mock).mockResolvedValue(
        mockResult
      );

      await unoGameController.getCurrentScores(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Pontuações obtidas com sucesso",
        errors: [],
      });
    });

    it("should handle missing gameId", async () => {
      mockRequest.params = {};

      await unoGameController.getCurrentScores(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["gameId é obrigatório"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      (UnoGameService.getCurrentScores as jest.Mock).mockRejectedValue(error);

      await unoGameController.getCurrentScores(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro ao obter pontuações",
        errors: ["Service error"],
      });
    });
  });

  describe("playerAction", () => {
    beforeEach(() => {
      mockRequest = {
        params: { gameId: "game-123" },
        body: {
          player: "Player1",
          action: "play-card",
          card: "Blue 5",
        },
      };
    });

    it("should handle play card action", async () => {
      const mockResult = {
        message: "Player1 played Blue 5. Turn ended.",
        turnEnded: true,
      };

      (UnoGameService.playCard as jest.Mock).mockResolvedValue(mockResult);

      await unoGameController.playerAction(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Ação realizada e turno finalizado",
        errors: [],
      });
    });

    it("should handle draw card action", async () => {
      mockRequest.body = {
        player: "Player2",
        action: "draw-card",
      };

      const mockResult = {
        message: "Player2 drew a card from the deck.",
        cardDrawn: "Green Reverse",
        turnEnded: true,
      };

      (UnoGameService.drawCard as jest.Mock).mockResolvedValue(mockResult);

      await unoGameController.playerAction(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Ação realizada e turno finalizado",
        errors: [],
      });
    });

    it("should handle missing gameId", async () => {
      mockRequest.params = {};

      await unoGameController.playerAction(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: ["gameId é obrigatório"],
      });
    });

    it("should handle invalid action", async () => {
      mockRequest.body = {
        player: "Player1",
        action: "invalid-action",
      };

      await unoGameController.playerAction(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Ação inválida",
        errors: ["action deve ser 'play-card' ou 'draw-card'"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      (UnoGameService.playCard as jest.Mock).mockRejectedValue(error);

      await unoGameController.playerAction(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro ao executar ação",
        errors: ["Service error"],
      });
    });
  });
});
