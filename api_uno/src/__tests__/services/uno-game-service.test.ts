import { UnoGameService } from "../../services/unoGameService";

// Mock do Prisma
jest.mock("../../database/client", () => ({
  prisma: {
    $transaction: jest.fn(),
    game: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    gameState: {
      findFirst: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      findMany: jest.fn(),
    },
    gameMove: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
    card: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
    score: {
      findMany: jest.fn(),
    },
  },
}));

describe("UnoGameService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("dealCards", () => {
    it("should deal cards successfully", async () => {
      const mockGame = {
        id: "game1",
        status: "ACTIVE",
        cards: [],
      };

      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValue(mockGame);
      prisma.game.update.mockResolvedValue({});
      prisma.card.create.mockResolvedValue({ id: "card1", color: "RED", value: "FIVE" });
      prisma.gameMove.create.mockResolvedValue({});
      
      // Mock $transaction para savePlayerHands
      prisma.$transaction.mockImplementation((callback: any) => {
        const tx = {
          card: {
            create: jest.fn().mockResolvedValue({ id: "card1" }),
          },
        };
        return callback(tx);
      });

      const request = {
        players: ["Player1", "Player2", "Player3"],
        cardsPerPlayer: 7,
      };

      const result = await UnoGameService.dealCards("game1", request);

      expect(result.message).toBe("Cards dealt successfully.");
      expect(result.players).toBeDefined();
      expect(Object.keys(result.players)).toHaveLength(3);
      expect(result.players.Player1).toHaveLength(7);
      expect(result.players.Player2).toHaveLength(7);
      expect(result.players.Player3).toHaveLength(7);
    });

    it("should throw error if game not found", async () => {
      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValue(null);

      const request = {
        players: ["Player1", "Player2"],
        cardsPerPlayer: 7,
      };

      await expect(UnoGameService.dealCards("invalid-game", request))
        .rejects.toThrow("Failed to deal cards: Game not found");
    });

    it("should throw error if game is not active", async () => {
      const mockGame = {
        id: "game1",
        status: "WAITING",
        cards: [],
      };

      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValue(mockGame);

      const request = {
        players: ["Player1", "Player2"],
        cardsPerPlayer: 7,
      };

      await expect(UnoGameService.dealCards("game1", request))
        .rejects.toThrow("Failed to deal cards: Game is not active");
    });
  });

  describe("playCard", () => {
    it("should play card successfully", async () => {
      const mockGame = {
        id: "game1",
        currentPlayerId: "Player1",
        topCard: { color: "GREEN", value: "SEVEN" },
        gameStates: [],
      };

      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValue(mockGame);
      prisma.game.update.mockResolvedValue({});
      prisma.gameMove.create.mockResolvedValue({});

      const request = {
        player: "Player1",
        cardPlayed: "GREEN SEVEN",
      };

      const result = await UnoGameService.playCard("game1", request);

      expect(result.success).toBe(true);
      expect(result.message).toBe("Card played successfully.");
      expect(result.nextPlayer).toBeDefined();
    });

    it("should reject invalid card", async () => {
      const mockGame = {
        id: "game1",
        currentPlayerId: "Player1",
        topCard: { color: "GREEN", value: "SEVEN" },
        gameStates: [],
      };

      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValue(mockGame);

      const request = {
        player: "Player1",
        cardPlayed: "Red 5", // Não combina com Green 7
      };

      const result = await UnoGameService.playCard("game1", request);

      expect(result.success).toBe(false);
      expect(result.message).toContain("Invalid card");
    });

    it("should reject if not player's turn", async () => {
      const mockGame = {
        id: "game1",
        currentPlayerId: "Player2", // Não é Player1
        topCard: { color: "GREEN", value: "SEVEN" },
        gameStates: [],
      };

      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValue(mockGame);

      const request = {
        player: "Player1",
        cardPlayed: "Green 7",
      };

      await expect(UnoGameService.playCard("game1", request))
        .rejects.toThrow("Failed to play card: Not your turn");
    });
  });

  describe("drawCard", () => {
    it("should draw card successfully", async () => {
      const mockGame = {
        id: "game1",
        currentPlayerId: "Player1",
      };

      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValue(mockGame);

      const result = await UnoGameService.drawCard("game1", "Player1");

      expect(result.message).toContain("drew a card from the deck");
      expect(result.cardDrawn).toBeDefined();
    });

    it("should reject if not player's turn", async () => {
      const mockGame = {
        id: "game1",
        currentPlayerId: "Player2", // Não é Player1
      };

      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValue(mockGame);

      await expect(UnoGameService.drawCard("game1", "Player1"))
        .rejects.toThrow("Failed to draw card: Not your turn");
    });
  });

  describe("sayUno", () => {
    it("should say UNO successfully", async () => {
      const mockPlayerState = {
        id: "state1",
        handSize: 1, // Apenas uma carta
        saidUno: false,
      };

      const { prisma } = require("../../database/client");
      prisma.gameState.findFirst.mockResolvedValue(mockPlayerState);
      prisma.gameState.update.mockResolvedValue({});

      const request = {
        player: "Player1",
        action: "Say UNO",
      };

      const result = await UnoGameService.sayUno("game1", request);

      expect(result.message).toContain("said UNO successfully");
    });

    it("should reject if player has more than 1 card", async () => {
      const mockPlayerState = {
        id: "state1",
        handSize: 3, // Mais de uma carta
        saidUno: false,
      };

      const { prisma } = require("../../database/client");
      prisma.gameState.findFirst.mockResolvedValue(mockPlayerState);

      const request = {
        player: "Player1",
        action: "Say UNO",
      };

      await expect(UnoGameService.sayUno("game1", request))
        .rejects.toThrow("Failed to say UNO: You can only say UNO when you have 1 card left");
    });

    it("should reject invalid action", async () => {
      const request = {
        player: "Player1",
        action: "Invalid Action",
      };

      await expect(UnoGameService.sayUno("game1", request))
        .rejects.toThrow("Failed to say UNO: Invalid action");
    });
  });

  describe("challengePlayer", () => {
    it("should challenge successfully if player forgot UNO", async () => {
      const mockChallengedState = {
        id: "state1",
        handSize: 1,
        saidUno: false, // Esqueceu de dizer UNO
      };

      const { prisma } = require("../../database/client");
      prisma.gameState.findFirst.mockResolvedValue(mockChallengedState);

      const request = {
        challenger: "Player2",
        challengedPlayer: "Player1",
      };

      const result = await UnoGameService.challengePlayer("game1", request);

      expect(result.success).toBe(true);
      expect(result.message).toContain("Challenge successful");
    });

    it("should fail challenge if player said UNO", async () => {
      const mockChallengedState = {
        id: "state1",
        handSize: 1,
        saidUno: true, // Disse UNO
      };

      const { prisma } = require("../../database/client");
      prisma.gameState.findFirst.mockResolvedValue(mockChallengedState);

      const request = {
        challenger: "Player2",
        challengedPlayer: "Player1",
      };

      const result = await UnoGameService.challengePlayer("game1", request);

      expect(result.success).toBe(false);
      expect(result.message).toContain("Challenge failed");
    });

    it("should fail challenge if player doesn't have 1 card", async () => {
      const mockChallengedState = {
        id: "state1",
        handSize: 3, // Mais de uma carta
        saidUno: false,
      };

      const { prisma } = require("../../database/client");
      prisma.gameState.findFirst.mockResolvedValue(mockChallengedState);

      const request = {
        challenger: "Player2",
        challengedPlayer: "Player1",
      };

      await expect(UnoGameService.challengePlayer("game1", request))
        .rejects.toThrow("Challenge failed: Challenge failed. Player does not have 1 card left.");
    });
  });

  describe("endPlayerTurn", () => {
    it("should end player turn successfully", async () => {
      const mockGame = {
        id: "game1",
        currentPlayerId: "Player1",
        turnNumber: 1,
      };

      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValue(mockGame);
      prisma.game.update.mockResolvedValue({});
      prisma.gameState.updateMany.mockResolvedValue({});

      const result = await UnoGameService.endPlayerTurn("game1", "Player1");

      expect(result.message).toContain("turn ended");
      expect(result.message).toContain("Next player");
    });

    it("should reject if not player's turn", async () => {
      const mockGame = {
        id: "game1",
        currentPlayerId: "Player2", // Não é Player1
        turnNumber: 1,
      };

      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValue(mockGame);

      await expect(UnoGameService.endPlayerTurn("game1", "Player1"))
        .rejects.toThrow("Failed to end turn: Not your turn");
    });
  });

  describe("checkGameEnd", () => {
    it("should detect game end when one player has no cards", async () => {
      // Mock para apenas UM jogador COM cartas (condição de vitória)
      const mockPlayersWithCards = [
        { playerId: "Player2", handSize: 3 }, // Único jogador restante com cartas
      ];
      
      // Mock para calculateFinalScores
      const mockScores = {
        Player1: 0,
        Player2: 15,
        Player3: 25
      };

      const { prisma } = require("../../database/client");
      prisma.gameState.findMany.mockResolvedValue(mockPlayersWithCards);
      prisma.game.update.mockResolvedValue({});
      prisma.gameMove.create.mockResolvedValue({});
      
      // Mock calculateFinalScores method usando any para acessar método privado
      (UnoGameService as any).calculateFinalScores = jest.fn().mockResolvedValue(mockScores);

      const result = await UnoGameService.checkGameEnd("game1");

      expect(result).toBeDefined();
      expect(result.message).toContain("has won the game");
      expect(result.scores).toBeDefined();
    });

    it("should return null if game continues", async () => {
      const mockPlayersWithCards = [
        { playerId: "Player1", handSize: 2 }, // Com cartas
        { playerId: "Player2", handSize: 3 }, // Com cartas
        { playerId: "Player3", handSize: 1 }, // Com cartas
      ];

      const { prisma } = require("../../database/client");
      prisma.gameState.findMany.mockResolvedValue(mockPlayersWithCards);

      const result = await UnoGameService.checkGameEnd("game1");

      expect(result).toBeNull();
    });
  });

  describe("getGameStatus", () => {
    it("should return game status successfully", async () => {
      const mockGame = {
        id: "game1",
        currentPlayerId: "player1",
        topCard: { color: "GREEN", value: "SEVEN" },
        gameStates: [
          {
            playerId: "player1",
            player: { username: "Player1" },
          },
        ],
        gameMoves: [
          {
            playerId: "player1",
            player: { username: "Player1" },
            description: "Played Green 7",
          },
        ],
        currentPlayer: { username: "Player1" },
      };

      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValue(mockGame);
      prisma.card.findMany.mockResolvedValue([
        { color: "RED", value: "THREE" },
        { color: "BLUE", value: "SKIP" },
      ]);

      const result = await UnoGameService.getGameStatus("game1");

      expect(result.currentPlayer).toBe("player1");
      expect(result.topCard).toBe("GREEN SEVEN");
      expect(result.hands).toBeDefined();
      expect(result.turnHistory).toBeDefined();
    });

    it("should throw error if game not found", async () => {
      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValue(null);

      await expect(UnoGameService.getGameStatus("invalid-game"))
        .rejects.toThrow("Failed to get game status: Game not found");
    });
  });

  describe("getPlayerHand", () => {
    it("should return player hand successfully", async () => {
      const mockCards = [
        { color: "RED", value: "THREE" },
        { color: "BLUE", value: "SKIP" },
        { color: "GREEN", value: "SEVEN" },
      ];

      const { prisma } = require("../../database/client");
      prisma.card.findMany.mockResolvedValue(mockCards);

      const result = await UnoGameService.getPlayerHand("game1", "player1");

      expect(result.player).toBe("player1");
      expect(result.hand).toHaveLength(3);
      expect(result.hand).toContain("RED THREE");
      expect(result.hand).toContain("BLUE SKIP");
      expect(result.hand).toContain("GREEN SEVEN");
    });
  });

  describe("getGameHistory", () => {
    it("should return game history successfully", async () => {
      const mockMoves = [
        {
          player: { username: "Player1" },
          description: "Played Red 3",
        },
        {
          player: { username: "Player2" },
          description: "Drew a card",
        },
      ];

      const { prisma } = require("../../database/client");
      prisma.gameMove.findMany.mockResolvedValue(mockMoves);

      const result = await UnoGameService.getGameHistory("game1");

      expect(result.history).toHaveLength(2);
      expect(result.history[0]?.player).toBe("Player1");
      expect(result.history[0]?.action).toBe("Played Red 3");
      expect(result.history[1]?.player).toBe("Player2");
      expect(result.history[1]?.action).toBe("Drew a card");
    });
  });

  describe("getCurrentScores", () => {
    it("should return current scores successfully", async () => {
      const mockScores = [
        {
          score: 15,
          player: { username: "Player1" },
        },
        {
          score: 5,
          player: { username: "Player2" },
        },
        {
          score: 10,
          player: { username: "Player3" },
        },
      ];

      const { prisma } = require("../../database/client");
      prisma.score.findMany.mockResolvedValue(mockScores);

      const result = await UnoGameService.getCurrentScores("game1");

      expect(result.scores).toBeDefined();
      expect(result.scores.Player1).toBe(15);
      expect(result.scores.Player2).toBe(5);
      expect(result.scores.Player3).toBe(10);
    });
  });
});
