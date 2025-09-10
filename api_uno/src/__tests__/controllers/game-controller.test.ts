import { Request, Response } from "express";
import { GameController } from "../../controllers/gameController";
import { GameService } from "../../services/gameService";

// Mock do GameService
jest.mock("../../services/gameService");
const MockGameService = GameService as jest.MockedClass<typeof GameService>;

// Mock da função de validação
jest.mock("../../utils/validation");
import { validateGame } from "../../utils/validation";
const mockValidateGame = validateGame as jest.MockedFunction<
  typeof validateGame
>;

describe("GameController", () => {
  let gameController: GameController;
  let mockGameService: jest.Mocked<GameService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    jest.clearAllMocks();

    // Setup mocks
    mockGameService = new MockGameService() as jest.Mocked<GameService>;
    MockGameService.mockImplementation(() => mockGameService);

    gameController = new GameController();

    mockRequest = {
      body: {},
      params: {},
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe("joinGame", () => {
    it("deve permitir jogador entrar no jogo com sucesso", async () => {
      const gameId = "game123";
      const playerId = "player123";
      const joinResult = {
        id: "score123",
        playerId,
        gameId,
        score: 0,
        position: 0,
        timestamp: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        player: {
          id: playerId,
          name: "Test Player",
          age: 25,
          email: "test@email.com",
          username: "testuser",
          password: "hashed",
          userId: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };
      mockGameService.joinGame.mockResolvedValue(joinResult);

      await gameController.joinGame(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.joinGame).toHaveBeenCalledWith(gameId, playerId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: "Jogador adicionado ao jogo com sucesso",
        data: joinResult,
        errors: [],
      });
    });

    it("deve tratar erro ao entrar no jogo", async () => {
      const gameId = "game123";
      const playerId = "player123";

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };
      mockGameService.joinGame.mockRejectedValue(
        new Error("Jogo já está cheio")
      );

      await gameController.joinGame(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Jogo já está cheio"],
      });
    });

    it("deve tratar erro genérico", async () => {
      const gameId = "game123";
      const playerId = "player123";

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };
      mockGameService.joinGame.mockRejectedValue("Erro não tipado");

      await gameController.joinGame(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Erro ao juntar-se ao jogo"],
      });
    });
  });

  describe("startGame", () => {
    it("deve iniciar jogo com sucesso", async () => {
      const gameId = "game123";
      const startResult = {
        id: gameId,
        title: "Test Game",
        status: "ACTIVE" as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: "CLOCKWISE" as const,
        topCardId: null,
        currentPlayerId: null,
        turnNumber: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        scores: [],
      };

      mockRequest.params = { gameId };
      mockGameService.startGame.mockResolvedValue(startResult);

      await gameController.startGame(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.startGame).toHaveBeenCalledWith(gameId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: "Jogo iniciado com sucesso",
        data: startResult,
      });
    });

    it("deve tratar erro ao iniciar jogo", async () => {
      const gameId = "game123";

      mockRequest.params = { gameId };
      mockGameService.startGame.mockRejectedValue(
        new Error("Mínimo de 2 jogadores necessário")
      );

      await gameController.startGame(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Mínimo de 2 jogadores necessário",
        data: null,
      });
    });
  });

  describe("getGameState", () => {
    it("deve retornar estado do jogo com sucesso", async () => {
      const gameId = "game123";
      const gameState = {
        game: {
          id: gameId,
          title: "Test Game",
          status: "ACTIVE" as const,
          maxPlayers: 4,
          currentTurn: 0,
          direction: "CLOCKWISE" as const,
          topCardId: null,
          currentPlayerId: null,
          turnNumber: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          scores: [],
          cards: [],
          gameStates: [],
        },
        playerCount: 4,
        isActive: true,
        isWaiting: false,
        isFinished: false,
        topCard: null,
        players: [],
      };

      mockRequest.params = { gameId };
      mockGameService.getGameState.mockResolvedValue(gameState);

      await gameController.getGameState(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.getGameState).toHaveBeenCalledWith(gameId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: "Estado do jogo obtido com sucesso",
        data: gameState,
      });
    });

    it("deve tratar erro ao buscar estado do jogo", async () => {
      const gameId = "game123";

      mockRequest.params = { gameId };
      mockGameService.getGameState.mockRejectedValue(
        new Error("Jogo não encontrado")
      );

      await gameController.getGameState(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Jogo não encontrado",
        data: null,
      });
    });
  });

  describe("playCard", () => {
    it("deve jogar carta com sucesso", async () => {
      const gameId = "game123";
      const playerId = "player123";
      const cardId = "card123";
      const playResult = {
        message: "Carta jogada com sucesso",
        playedCard: {
          id: cardId,
          color: "RED" as const,
          value: "FIVE" as const,
          gameId,
          playerId: null,
          position: "DISCARD" as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        chosenColor: undefined,
      };

      mockRequest.params = { gameId };
      mockRequest.body = { playerId, cardId };
      mockGameService.playCard.mockResolvedValue(playResult);

      await gameController.playCard(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.playCard).toHaveBeenCalledWith(
        gameId,
        playerId,
        cardId,
        undefined
      );
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: "Carta jogada com sucesso",
        data: playResult,
      });
    });

    it("deve jogar carta com cor escolhida", async () => {
      const gameId = "game123";
      const playerId = "player123";
      const cardId = "card123";
      const chosenColor = "RED";
      const playResult = {
        message: "Carta jogada com sucesso",
        playedCard: {
          id: cardId,
          color: "WILD" as const,
          value: "WILD" as const,
          gameId,
          playerId: null,
          position: "DISCARD" as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        chosenColor,
      };

      mockRequest.params = { gameId };
      mockRequest.body = { playerId, cardId, chosenColor };
      mockGameService.playCard.mockResolvedValue(playResult);

      await gameController.playCard(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.playCard).toHaveBeenCalledWith(
        gameId,
        playerId,
        cardId,
        chosenColor
      );
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: "Carta jogada com sucesso",
        data: playResult,
      });
    });

    it("deve tratar erro ao jogar carta", async () => {
      const gameId = "game123";
      const playerId = "player123";
      const cardId = "card123";

      mockRequest.params = { gameId };
      mockRequest.body = { playerId, cardId };
      mockGameService.playCard.mockRejectedValue(
        new Error("Não é o seu turno")
      );

      await gameController.playCard(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Não é o seu turno",
        data: null,
      });
    });
  });

  describe("drawCard", () => {
    it("deve comprar carta com sucesso", async () => {
      const gameId = "game123";
      const playerId = "player123";
      const drawnCard = {
        id: "card123",
        color: "BLUE" as const,
        value: "THREE" as const,
        gameId,
        playerId,
        position: "HAND" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };
      mockGameService.drawCard.mockResolvedValue(drawnCard);

      await gameController.drawCard(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.drawCard).toHaveBeenCalledWith(gameId, playerId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: "Carta comprada com sucesso",
        data: drawnCard,
      });
    });

    it("deve tratar erro ao comprar carta", async () => {
      const gameId = "game123";
      const playerId = "player123";

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };
      mockGameService.drawCard.mockRejectedValue(
        new Error("Não há cartas disponíveis")
      );

      await gameController.drawCard(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Não há cartas disponíveis",
        data: null,
      });
    });
  });

  describe("getPlayerHand", () => {
    it("deve retornar cartas da mão do jogador", async () => {
      const gameId = "game123";
      const playerId = "player123";
      const playerHand = [
        {
          id: "card1",
          color: "RED" as const,
          value: "FIVE" as const,
          gameId,
          playerId,
          position: "HAND" as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "card2",
          color: "BLUE" as const,
          value: "THREE" as const,
          gameId,
          playerId,
          position: "HAND" as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockRequest.params = { gameId };
      mockRequest.params = { gameId, playerId };
      mockGameService.getPlayerHand.mockResolvedValue(playerHand);

      await gameController.getPlayerHand(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.getPlayerHand).toHaveBeenCalledWith(
        gameId,
        playerId
      );
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: "Mão do jogador obtida com sucesso",
        data: playerHand,
      });
    });

    it("deve tratar erro ao buscar cartas da mão", async () => {
      const gameId = "game123";
      const playerId = "player123";

      mockRequest.params = { gameId };
      mockRequest.params = { gameId, playerId };
      mockGameService.getPlayerHand.mockRejectedValue(
        new Error("Jogador não encontrado")
      );

      await gameController.getPlayerHand(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Jogador não encontrado",
        data: null,
      });
    });
  });

  describe("getCurrentScores", () => {
    it("deve retornar pontuações atuais", async () => {
      const gameId = "game123";
      const scores = [
        {
          playerId: "player1",
          playerName: "Player 1",
          score: 150,
          position: 0,
        },
        {
          playerId: "player2",
          playerName: "Player 2",
          score: 120,
          position: 1,
        },
      ];

      mockRequest.params = { gameId };
      mockGameService.getCurrentScores.mockResolvedValue(scores);

      await gameController.getCurrentScores(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.getCurrentScores).toHaveBeenCalledWith(gameId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: "Pontuações atuais obtidas com sucesso",
        data: scores,
      });
    });

    it("deve tratar erro ao buscar pontuações", async () => {
      const gameId = "game123";

      mockRequest.params = { gameId };
      mockGameService.getCurrentScores.mockRejectedValue(
        new Error("Jogo não encontrado")
      );

      await gameController.getCurrentScores(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Jogo não encontrado",
        data: null,
      });
    });
  });

  describe("leaveGame", () => {
    it("deve permitir jogador sair do jogo com sucesso", async () => {
      const gameId = "game123";
      const playerId = "player123";
      const leaveResult = {
        message: "Jogador removido do jogo",
        gameId,
        playerId,
      };

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };
      mockGameService.leaveGame.mockResolvedValue(leaveResult);

      await gameController.leaveGame(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.leaveGame).toHaveBeenCalledWith(gameId, playerId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: "Jogador removido do jogo com sucesso",
        data: leaveResult,
      });
    });

    it("deve tratar erro ao sair do jogo", async () => {
      const gameId = "game123";
      const playerId = "player123";

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };
      mockGameService.leaveGame.mockRejectedValue(
        new Error("Jogador não encontrado no jogo")
      );

      await gameController.leaveGame(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Jogador não encontrado no jogo",
        data: null,
      });
    });

    it("deve tratar erro genérico ao sair do jogo", async () => {
      const gameId = "game123";
      const playerId = "player123";

      mockRequest.params = { gameId };
      mockRequest.body = { playerId };
      mockGameService.leaveGame.mockRejectedValue("Erro não tipado");

      await gameController.leaveGame(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Erro ao sair do jogo",
        data: null,
      });
    });
  });

  describe("endGame", () => {
    it("deve finalizar jogo com sucesso", async () => {
      const gameId = "game123";
      const winnerId = "player123";
      const endResult = {
        id: gameId,
        title: "Test Game",
        status: "FINISHED" as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: "CLOCKWISE" as const,
        topCardId: null,
        currentPlayerId: null,
        turnNumber: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        scores: [],
      };

      mockRequest.params = { gameId };
      mockRequest.body = { winnerId };
      mockGameService.endGame.mockResolvedValue(endResult);

      await gameController.endGame(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.endGame).toHaveBeenCalledWith(gameId, winnerId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: "Jogo finalizado com sucesso",
        data: endResult,
      });
    });

    it("deve tratar erro ao finalizar jogo", async () => {
      const gameId = "game123";
      const winnerId = "player123";

      mockRequest.params = { gameId };
      mockRequest.body = { winnerId };
      mockGameService.endGame.mockRejectedValue(
        new Error("Jogo não pode ser finalizado")
      );

      await gameController.endGame(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Jogo não pode ser finalizado",
        data: null,
      });
    });

    it("deve tratar erro genérico ao finalizar jogo", async () => {
      const gameId = "game123";
      const winnerId = "player123";

      mockRequest.params = { gameId };
      mockRequest.body = { winnerId };
      mockGameService.endGame.mockRejectedValue("Erro não tipado");

      await gameController.endGame(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Erro ao finalizar o jogo",
        data: null,
      });
    });
  });

  describe("getGamePlayers", () => {
    it("deve retornar lista de jogadores do jogo", async () => {
      const gameId = "game123";
      const players = [
        {
          id: "player1",
          name: "Player 1",
          score: 0,
          position: 0,
          joinedAt: new Date(),
        },
        {
          id: "player2",
          name: "Player 2",
          score: 0,
          position: 1,
          joinedAt: new Date(),
        },
      ];

      mockRequest.params = { gameId };
      mockGameService.getGamePlayers.mockResolvedValue(players);

      await gameController.getGamePlayers(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.getGamePlayers).toHaveBeenCalledWith(gameId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: "Lista de jogadores obtida com sucesso",
        data: players,
      });
    });

    it("deve tratar erro ao buscar jogadores", async () => {
      const gameId = "game123";

      mockRequest.params = { gameId };
      mockGameService.getGamePlayers.mockRejectedValue(
        new Error("Jogo não encontrado")
      );

      await gameController.getGamePlayers(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Jogo não encontrado",
        data: null,
      });
    });

    it("deve tratar erro genérico ao buscar jogadores", async () => {
      const gameId = "game123";

      mockRequest.params = { gameId };
      mockGameService.getGamePlayers.mockRejectedValue("Erro não tipado");

      await gameController.getGamePlayers(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Erro ao obter lista de jogadores",
        data: null,
      });
    });
  });

  describe("getCurrentPlayer", () => {
    it("deve retornar jogador atual", async () => {
      const gameId = "game123";
      const currentPlayer = {
        id: "player123",
        name: "Current Player",
        age: 25,
        email: "current@email.com",
        username: "current",
        password: "hashed",
        userId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        isCurrentTurn: true,
      };

      mockRequest.params = { gameId };
      mockGameService.getCurrentPlayer.mockResolvedValue(currentPlayer);

      await gameController.getCurrentPlayer(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.getCurrentPlayer).toHaveBeenCalledWith(gameId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: "Jogador atual obtido com sucesso",
        data: currentPlayer,
      });
    });

    it("deve tratar erro ao buscar jogador atual", async () => {
      const gameId = "game123";

      mockRequest.params = { gameId };
      mockGameService.getCurrentPlayer.mockRejectedValue(
        new Error("Nenhum jogador ativo")
      );

      await gameController.getCurrentPlayer(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Nenhum jogador ativo",
        data: null,
      });
    });

    it("deve tratar erro genérico ao buscar jogador atual", async () => {
      const gameId = "game123";

      mockRequest.params = { gameId };
      mockGameService.getCurrentPlayer.mockRejectedValue("Erro não tipado");

      await gameController.getCurrentPlayer(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Erro ao obter jogador atual",
        data: null,
      });
    });
  });

  describe("create", () => {
    it("deve criar jogo com sucesso", async () => {
      const gameData = {
        title: "Novo Jogo",
        maxPlayers: 4,
      };
      const createdGame = {
        id: "game123",
        title: "Novo Jogo",
        status: "WAITING" as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: "CLOCKWISE" as const,
        topCardId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRequest.body = gameData;
      mockValidateGame.mockReturnValue({ isValid: true, errors: [] });
      mockGameService.createGame.mockResolvedValue(createdGame);

      await gameController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockValidateGame).toHaveBeenCalledWith(gameData);
      expect(mockGameService.createGame).toHaveBeenCalledWith(gameData);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: createdGame,
        message: "Jogo criado com sucesso",
        errors: [],
      });
    });

    it("deve retornar erro de validação", async () => {
      const gameData = { title: "" };
      const validationErrors = ["Título é obrigatório"];

      mockRequest.body = gameData;
      mockValidateGame.mockReturnValue({
        isValid: false,
        errors: validationErrors,
      });

      await gameController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockValidateGame).toHaveBeenCalledWith(gameData);
      expect(mockGameService.createGame).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: validationErrors,
      });
    });

    it("deve tratar erro interno do servidor", async () => {
      const gameData = {
        title: "Novo Jogo",
        maxPlayers: 4,
      };

      mockRequest.body = gameData;
      mockValidateGame.mockReturnValue({ isValid: true, errors: [] });
      mockGameService.createGame.mockRejectedValue(new Error("Database error"));

      await gameController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ["Database error"],
      });
    });
  });

  describe("getById", () => {
    it("deve retornar jogo por ID", async () => {
      const gameId = "game123";
      const game = {
        id: gameId,
        title: "Test Game",
        status: "ACTIVE" as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: "CLOCKWISE" as const,
        topCardId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRequest.params = { id: gameId };
      mockGameService.getGameById.mockResolvedValue(game);

      await gameController.getById(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.getGameById).toHaveBeenCalledWith(gameId);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: game,
        message: "Jogo encontrado",
        errors: [],
      });
    });

    it("deve retornar 404 quando jogo não encontrado", async () => {
      const gameId = "game123";

      mockRequest.params = { id: gameId };
      mockGameService.getGameById.mockResolvedValue(null);

      await gameController.getById(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Jogo não encontrado",
        errors: [],
      });
    });

    it("deve tratar erro interno do servidor", async () => {
      const gameId = "game123";

      mockRequest.params = { id: gameId };
      mockGameService.getGameById.mockRejectedValue(
        new Error("Database error")
      );

      await gameController.getById(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ["Database error"],
      });
    });
  });

  describe("update", () => {
    it("deve atualizar jogo com sucesso", async () => {
      const gameId = "game123";
      const updateData = {
        title: "Jogo Atualizado",
        maxPlayers: 6,
      };
      const updatedGame = {
        id: gameId,
        title: "Jogo Atualizado",
        status: "ACTIVE" as const,
        maxPlayers: 6,
        currentTurn: 0,
        direction: "CLOCKWISE" as const,
        topCardId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRequest.params = { id: gameId };
      mockRequest.body = updateData;
      mockValidateGame.mockReturnValue({ isValid: true, errors: [] });
      mockGameService.updateGame.mockResolvedValue(updatedGame);

      await gameController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockValidateGame).toHaveBeenCalledWith(updateData);
      expect(mockGameService.updateGame).toHaveBeenCalledWith(
        gameId,
        updateData
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: updatedGame,
        message: "Jogo atualizado com sucesso",
        errors: [],
      });
    });

    it("deve retornar erro de validação", async () => {
      const gameId = "game123";
      const updateData = { title: "" };
      const validationErrors = ["Título é obrigatório"];

      mockRequest.params = { id: gameId };
      mockRequest.body = updateData;
      mockValidateGame.mockReturnValue({
        isValid: false,
        errors: validationErrors,
      });

      await gameController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Dados inválidos",
        errors: validationErrors,
      });
    });

    it("deve retornar 404 quando jogo não encontrado (P2025)", async () => {
      const gameId = "game123";
      const updateData = { title: "Jogo Atualizado" };
      const prismaError = new Error("Record not found");
      (prismaError as any).code = "P2025";

      mockRequest.params = { id: gameId };
      mockRequest.body = updateData;
      mockValidateGame.mockReturnValue({ isValid: true, errors: [] });
      mockGameService.updateGame.mockRejectedValue(prismaError);

      await gameController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Jogo não encontrado",
        errors: [],
      });
    });

    it("deve tratar erro interno do servidor", async () => {
      const gameId = "game123";
      const updateData = { title: "Jogo Atualizado" };

      mockRequest.params = { id: gameId };
      mockRequest.body = updateData;
      mockValidateGame.mockReturnValue({ isValid: true, errors: [] });
      mockGameService.updateGame.mockRejectedValue(new Error("Database error"));

      await gameController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ["Database error"],
      });
    });
  });

  describe("delete", () => {
    it("deve excluir jogo com sucesso", async () => {
      const gameId = "game123";

      mockRequest.params = { id: gameId };
      mockGameService.deleteGame.mockResolvedValue(undefined);

      await gameController.delete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockGameService.deleteGame).toHaveBeenCalledWith(gameId);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: null,
        message: "Jogo excluído com sucesso",
        errors: [],
      });
    });

    it("deve retornar 404 quando jogo não encontrado (P2025)", async () => {
      const gameId = "game123";
      const prismaError = new Error("Record not found");
      (prismaError as any).code = "P2025";

      mockRequest.params = { id: gameId };
      mockGameService.deleteGame.mockRejectedValue(prismaError);

      await gameController.delete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Jogo não encontrado",
        errors: [],
      });
    });

    it("deve tratar erro interno do servidor", async () => {
      const gameId = "game123";

      mockRequest.params = { id: gameId };
      mockGameService.deleteGame.mockRejectedValue(new Error("Database error"));

      await gameController.delete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: ["Database error"],
      });
    });
  });
});
