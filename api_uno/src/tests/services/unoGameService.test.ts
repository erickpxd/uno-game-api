import { UnoGameService } from "../../services/unoGameService";
import { prisma } from "../../database/client";
import { GameStatus, CardColor, CardValue, CardPosition, MoveType } from "@prisma/client";

// Mock do Prisma
jest.mock("../../database/client", () => ({
  prisma: {
    $transaction: jest.fn(),
    game: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    card: {
      create: jest.fn(),
      createMany: jest.fn(),
      findMany: jest.fn(),
    },
    gameMove: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
    gameState: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    score: {
      findMany: jest.fn(),
    },
  },
}));

// Mock do logger
jest.mock("../../utils/logger", () => ({
  logInfo: jest.fn(),
  logError: jest.fn(),
}));

describe("UnoGameService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("dealCards", () => {
    const mockGame = {
      id: "game-123",
      status: GameStatus.ACTIVE,
      maxPlayers: 4,
      title: "Test Game",
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: "user-123",
      cards: [],
      topCardId: null,
      currentPlayerId: null,
      turnNumber: 0,
    };

    const mockTopCard = {
      id: "card-123",
      color: CardColor.RED,
      value: CardValue.FIVE,
      gameId: "game-123",
      position: CardPosition.DISCARD,
      playerId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it("should deal cards successfully", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue(mockGame);
      (prisma.card.create as jest.Mock).mockResolvedValue(mockTopCard);
      (prisma.game.update as jest.Mock).mockResolvedValue(mockGame);
      (prisma.gameMove.create as jest.Mock).mockResolvedValue({});
      
      // Mock da transação para savePlayerHands
      (prisma.$transaction as jest.Mock).mockImplementation((callback) => {
        const tx = {
          card: {
            create: jest.fn().mockResolvedValue(mockTopCard),
          },
        };
        return callback(tx);
      });

      const result = await UnoGameService.dealCards("game-123", {
        players: ["Player1", "Player2", "Player3"],
        cardsPerPlayer: 7,
      });

      expect(result.message).toBe("Cards dealt successfully.");
      expect(result.players).toHaveProperty("Player1");
      expect(result.players).toHaveProperty("Player2");
      expect(result.players).toHaveProperty("Player3");
      expect(result.players.Player1).toHaveLength(7);
      expect(result.players.Player2).toHaveLength(7);
      expect(result.players.Player3).toHaveLength(7);
    });

    it("should throw error when game not found", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        UnoGameService.dealCards("invalid-game", {
          players: ["Player1"],
          cardsPerPlayer: 7,
        })
      ).rejects.toThrow("Failed to deal cards: Game not found");
    });

    it("should throw error when game is not active", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue({
        ...mockGame,
        status: GameStatus.FINISHED,
      });

      await expect(
        UnoGameService.dealCards("game-123", {
          players: ["Player1"],
          cardsPerPlayer: 7,
        })
      ).rejects.toThrow("Failed to deal cards: Game is not active");
    });

    it("should throw error when no players available", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue(mockGame);
      (prisma.card.create as jest.Mock).mockResolvedValue(mockTopCard);
      (prisma.game.update as jest.Mock).mockResolvedValue(mockGame);
      (prisma.gameMove.create as jest.Mock).mockResolvedValue({});
      
      (prisma.$transaction as jest.Mock).mockImplementation((callback: any) => {
        // Simula o contexto de transação
        const tx = {
          card: {
            create: jest.fn().mockResolvedValue(mockTopCard),
          },
        };
        return callback(tx);
      });

      await expect(
        UnoGameService.dealCards("game-123", {
          players: [],
          cardsPerPlayer: 7,
        })
      ).rejects.toThrow("Failed to deal cards: No players available");
    });
  });

  describe("playCard", () => {
    const mockGame = {
      id: "game-123",
      currentPlayerId: "Player1",
      topCard: {
        color: CardColor.RED,
        value: CardValue.SEVEN,
      },
      gameStates: [],
    };

    it("should play card successfully", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue(mockGame);
      (prisma.game.update as jest.Mock).mockResolvedValue(mockGame);
      (prisma.gameMove.create as jest.Mock).mockResolvedValue({});

      const result = await UnoGameService.playCard("game-123", {
        player: "Player1",
        cardPlayed: "RED EIGHT",
      });

      expect(result.success).toBe(true);
      expect(result.message).toBe("Card played successfully.");
    });

    it("should reject invalid card", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue(mockGame);

      const result = await UnoGameService.playCard("game-123", {
        player: "Player1",
        cardPlayed: "BLUE NINE", // Não combina com RED SEVEN
      });

      expect(result.success).toBe(false);
      expect(result.message).toBe("Invalid card. Please play a card that matches the top card on the discard pile.");
    });

    it("should throw error when not player's turn", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue({
        ...mockGame,
        currentPlayerId: "Player2",
      });

      await expect(
        UnoGameService.playCard("game-123", {
          player: "Player1",
          cardPlayed: "RED EIGHT",
        })
      ).rejects.toThrow("Failed to play card: Not your turn");
    });
  });

  describe("drawCard", () => {
    const mockGame = {
      id: "game-123",
      currentPlayerId: "Player1",
    };

    it("should draw card successfully", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue(mockGame);
      (prisma.gameMove.create as jest.Mock).mockResolvedValue({});

      const result = await UnoGameService.drawCard("game-123", "Player1");

      expect(result.message).toContain("drew a card from the deck");
      expect(result.cardDrawn).toBeDefined();
    });

    it("should throw error when not player's turn", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue({
        ...mockGame,
        currentPlayerId: "Player2",
      });

      await expect(
        UnoGameService.drawCard("game-123", "Player1")
      ).rejects.toThrow("Failed to draw card: Not your turn");
    });
  });

  describe("sayUno", () => {
    const mockGameState = {
      id: "state-123",
      handSize: 1,
      saidUno: false,
    };

    it("should say UNO successfully", async () => {
      (prisma.gameState.findFirst as jest.Mock).mockResolvedValue(mockGameState);
      (prisma.gameState.update as jest.Mock).mockResolvedValue(mockGameState);
      (prisma.gameMove.create as jest.Mock).mockResolvedValue({});

      const result = await UnoGameService.sayUno("game-123", {
        player: "Player1",
        action: "Say UNO",
      });

      expect(result.message).toBe("Player1 said UNO successfully.");
    });

    it("should throw error when player has more than 1 card", async () => {
      (prisma.gameState.findFirst as jest.Mock).mockResolvedValue({
        ...mockGameState,
        handSize: 3,
      });

      await expect(
        UnoGameService.sayUno("game-123", {
          player: "Player1",
          action: "Say UNO",
        })
      ).rejects.toThrow("Failed to say UNO: You can only say UNO when you have 1 card left");
    });

    it("should throw error for invalid action", async () => {
      await expect(
        UnoGameService.sayUno("game-123", {
          player: "Player1",
          action: "Invalid Action",
        })
      ).rejects.toThrow("Failed to say UNO: Invalid action");
    });
  });

  describe("challengePlayer", () => {
    it("should challenge player successfully", async () => {
      (prisma.gameState.findFirst as jest.Mock).mockResolvedValue({
        playerId: "Player1",
        handSize: 1,
        saidUno: false,
      });
      (prisma.gameState.findMany as jest.Mock).mockResolvedValue([
        { playerId: "Player1", handSize: 1, saidUno: false },
        { playerId: "Player2", handSize: 3, saidUno: true },
      ]);
      (prisma.game.update as jest.Mock).mockResolvedValue({});
      (prisma.gameMove.create as jest.Mock).mockResolvedValue({});
      (prisma.card.findMany as jest.Mock).mockResolvedValue([]);

      const result = await UnoGameService.challengePlayer("game-123", {
        challenger: "Player2",
        challengedPlayer: "Player1",
      });

      expect(result.message).toContain("forgot to say UNO and draws 2 cards");
      expect(result.success).toBe(true);
    });

    it("should throw error when challenged player doesn't have 1 card", async () => {
      (prisma.gameState.findFirst as jest.Mock).mockResolvedValue({
        playerId: "Player1",
        handSize: 2,
        saidUno: false,
      });

      await expect(
        UnoGameService.challengePlayer("game-123", {
          challenger: "Player2",
          challengedPlayer: "Player1",
        })
      ).rejects.toThrow("Challenge failed: Challenge failed. Player does not have 1 card left.");
    });
  });

  describe("endPlayerTurn", () => {
    const mockGame = {
      id: "game-123",
      currentPlayerId: "Player1",
      turnNumber: 1,
    };

    it("should end player turn successfully", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue(mockGame);
      (prisma.game.update as jest.Mock).mockResolvedValue(mockGame);
      (prisma.gameState.updateMany as jest.Mock).mockResolvedValue({});

      const result = await UnoGameService.endPlayerTurn("game-123", "Player1");

      expect(result.message).toContain("turn ended");
    });

    it("should throw error when not player's turn", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue({
        ...mockGame,
        currentPlayerId: "Player2",
      });

      await expect(
        UnoGameService.endPlayerTurn("game-123", "Player1")
      ).rejects.toThrow("Failed to end turn: Not your turn");
    });
  });

  describe("checkGameEnd", () => {
    it("should return null when game continues", async () => {
      (prisma.gameState.findMany as jest.Mock).mockResolvedValue([
        { playerId: "Player1", handSize: 3 },
        { playerId: "Player2", handSize: 2 },
        { playerId: "Player3", handSize: 1 },
      ]);

      const result = await UnoGameService.checkGameEnd("game-123");
      expect(result).toBeNull();
    });

    it("should end game when player wins", async () => {
      // Mock the findMany method to filter based on handSize > 0
      (prisma.gameState.findMany as jest.Mock).mockImplementation((args) => {
        if (args.where.handSize && args.where.handSize.gt === 0) {
          // Return only players with handSize > 0
          return [
            { playerId: "Player2", handSize: 3 },
          ];
        }
        // Return all players for other queries
        return [
          { playerId: "Player1", handSize: 0 },
          { playerId: "Player2", handSize: 3 },
          { playerId: "Player3", handSize: 0 },
        ];
      });
      (prisma.game.update as jest.Mock).mockResolvedValue({});
      (prisma.gameMove.create as jest.Mock).mockResolvedValue({});

      const result = await UnoGameService.checkGameEnd("game-123");

      expect(result).not.toBeNull();
      expect(result.message).toContain("has won the game!");
      expect(result.scores).toBeDefined();
    });
  });

  describe("getGameStatus", () => {
    const mockGame = {
      id: "game-123",
      currentPlayerId: "Player1",
      topCard: { color: CardColor.RED, value: CardValue.SEVEN },
      gameStates: [
        { playerId: "Player1", player: { username: "Player1" } },
      ],
      gameMoves: [
        { player: { username: "Player1" }, description: "Played card" },
      ],
    };

    it("should return game status successfully", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue(mockGame);
      (prisma.card.findMany as jest.Mock).mockResolvedValue([
        { color: CardColor.RED, value: CardValue.EIGHT },
      ]);

      const result = await UnoGameService.getGameStatus("game-123");

      expect(result.currentPlayer).toBe("Player1");
      expect(result.topCard).toBe("RED SEVEN");
      expect(result.hands).toBeDefined();
      expect(result.turnHistory).toBeDefined();
    });

    it("should throw error when game not found", async () => {
      (prisma.game.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        UnoGameService.getGameStatus("invalid-game")
      ).rejects.toThrow("Failed to get game status: Game not found");
    });
  });

  describe("getPlayerHand", () => {
    it("should return player hand successfully", async () => {
      (prisma.card.findMany as jest.Mock).mockResolvedValue([
        { color: CardColor.RED, value: CardValue.EIGHT },
        { color: CardColor.BLUE, value: CardValue.SKIP },
      ]);

      const result = await UnoGameService.getPlayerHand("game-123", "Player1");

      expect(result.player).toBe("Player1");
      expect(result.hand).toHaveLength(2);
      expect(result.hand).toContain("RED EIGHT");
      expect(result.hand).toContain("BLUE SKIP");
    });
  });

  describe("getGameHistory", () => {
    it("should get game history successfully", async () => {
      const mockGameMoves = [
        { player: { username: "Player1" }, description: "Played Red 3" },
        { player: { username: "Player2" }, description: "Drew a card" },
      ];

      (prisma.gameMove.findMany as jest.Mock).mockResolvedValue(mockGameMoves);

      const result = await UnoGameService.getGameHistory("game-123");

      expect(result).toEqual({
        history: [
          { player: "Player1", action: "Played Red 3" },
          { player: "Player2", action: "Drew a card" },
        ],
      });
      expect(prisma.gameMove.findMany).toHaveBeenCalledWith({
        where: { gameId: "game-123" },
        orderBy: { timestamp: "asc" },
        include: { player: true },
      });
    });

    it("should handle empty game history", async () => {
      (prisma.gameMove.findMany as jest.Mock).mockResolvedValue([]);

      const result = await UnoGameService.getGameHistory("game-123");

      expect(result).toEqual({
        history: [],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Database error");
      (prisma.gameMove.findMany as jest.Mock).mockRejectedValue(error);

      await expect(UnoGameService.getGameHistory("game-123")).rejects.toThrow(
        "Failed to get game history: Database error"
      );
    });
  });

  describe("getCurrentScores", () => {
    it("should return current scores successfully", async () => {
      (prisma.score.findMany as jest.Mock).mockResolvedValue([
        { player: { username: "Player1" }, score: 15 },
        { player: { username: "Player2" }, score: 5 },
        { player: { username: "Player3" }, score: 10 },
      ]);

      const result = await UnoGameService.getCurrentScores("game-123");

      expect(result.scores).toHaveProperty("Player1", 15);
      expect(result.scores).toHaveProperty("Player2", 5);
      expect(result.scores).toHaveProperty("Player3", 10);
    });
  });

  describe("joinGame", () => {
    it("should throw error for unimplemented method", async () => {
      await expect(
        UnoGameService.joinGame("game-123", "user-123", "Player1")
      ).rejects.toThrow("Method not implemented yet - schema migration needed");
    });
  });

  describe("Private methods", () => {
    describe("generateUnoDeck", () => {
      it("should generate correct number of cards", () => {
        const deck = (UnoGameService as any).generateUnoDeck();
        
        // 108 cartas no total (4 cores × 19 cartas + 8 coringas)
        expect(deck).toHaveLength(108);
        
        // Verificar se tem cartas de cada cor
        const colors = deck.map((card: any) => card.color);
        expect(colors).toContain("RED");
        expect(colors).toContain("BLUE");
        expect(colors).toContain("GREEN");
        expect(colors).toContain("YELLOW");
        expect(colors).toContain("WILD");
        
        // Verificar se tem cartas coringas
        const wildCards = deck.filter((card: any) => card.color === "WILD");
        expect(wildCards).toHaveLength(8);
        
        // Verificar se tem cartas de cada valor
        const values = deck.map((card: any) => card.value);
        expect(values).toContain("ZERO");
        expect(values).toContain("ONE");
        expect(values).toContain("NINE");
        expect(values).toContain("SKIP");
        expect(values).toContain("REVERSE");
        expect(values).toContain("DRAW_TWO");
        expect(values).toContain("WILD");
        expect(values).toContain("WILD_DRAW_FOUR");
      });
    });

    describe("shuffleDeck", () => {
      it("should shuffle deck without losing cards", () => {
        const originalDeck = [
          { id: "1", color: CardColor.RED, value: CardValue.ONE },
          { id: "2", color: CardColor.BLUE, value: CardValue.TWO },
          { id: "3", color: CardColor.GREEN, value: CardValue.THREE },
        ];
        
        const shuffledDeck = (UnoGameService as any).shuffleDeck([...originalDeck]);
        
        expect(shuffledDeck).toHaveLength(3);
        expect(shuffledDeck.map((card: any) => card.id).sort()).toEqual(
          originalDeck.map(card => card.id).sort()
        );
      });
    });

    describe("distributeCardsRecursively", () => {
      it("should distribute cards correctly", () => {
        const players = ["Player1", "Player2"];
        const cardsPerPlayer = 3;
        const deck = [
          { id: "1", color: CardColor.RED, value: CardValue.ONE },
          { id: "2", color: CardColor.BLUE, value: CardValue.TWO },
          { id: "3", color: CardColor.GREEN, value: CardValue.THREE },
          { id: "4", color: CardColor.YELLOW, value: CardValue.FOUR },
          { id: "5", color: CardColor.RED, value: CardValue.FIVE },
          { id: "6", color: CardColor.BLUE, value: CardValue.SIX },
        ];
        
        const result = (UnoGameService as any).distributeCardsRecursively(
          players,
          cardsPerPlayer,
          [...deck]
        );
        
        expect(result.Player1).toHaveLength(3);
        expect(result.Player2).toHaveLength(3);
        expect(result.Player1[0]).toMatch(/^[A-Z]+ [A-Z_]+$/);
        expect(result.Player2[0]).toMatch(/^[A-Z]+ [A-Z_]+$/);
      });
    });

    describe("isValidCardPlay", () => {
      it("should validate card plays correctly", () => {
        const topCard = { color: CardColor.RED, value: CardValue.SEVEN };
        
        // Carta válida - mesma cor
        expect((UnoGameService as any).isValidCardPlay("RED EIGHT", topCard)).toBe(true);
        
        // Carta válida - mesmo valor
        expect((UnoGameService as any).isValidCardPlay("BLUE SEVEN", topCard)).toBe(true);
        
        // Carta inválida
        expect((UnoGameService as any).isValidCardPlay("BLUE EIGHT", topCard)).toBe(false);
        
        // Carta coringa sempre válida
        expect((UnoGameService as any).isValidCardPlay("WILD WILD", topCard)).toBe(true);
        
        // Sem carta do topo
        expect((UnoGameService as any).isValidCardPlay("RED EIGHT", null)).toBe(true);
      });
    });
  });
});
