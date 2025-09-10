import {
  validateGame,
  validateCard,
  validatePlayer,
  validateScore,
} from "../../utils/validation";

describe("Validation Utils", () => {
  describe("validateGame", () => {
    it("should validate valid game data", () => {
      const gameData = {
        title: "UNO Game",
        status: "WAITING",
        maxPlayers: 4,
      };

      const result = validateGame(gameData);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject game without title", () => {
      const gameData = {
        status: "WAITING",
        maxPlayers: 4,
      };

      const result = validateGame(gameData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Nome/título é obrigatório e deve ser uma string não vazia"
      );
    });

    it("should accept game without status (optional field)", () => {
      const gameData = {
        title: "UNO Game",
        maxPlayers: 4,
      };

      const result = validateGame(gameData);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should accept game without maxPlayers (optional field)", () => {
      const gameData = {
        title: "UNO Game",
        status: "WAITING",
      };

      const result = validateGame(gameData);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject invalid status", () => {
      const gameData = {
        title: "UNO Game",
        status: "INVALID",
        maxPlayers: 4,
      };

      const result = validateGame(gameData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Status deve ser um dos valores: WAITING, ACTIVE, PAUSED, FINISHED, CANCELLED"
      );
    });

    it("should reject invalid title type", () => {
      const gameData = {
        title: 123,
        status: "WAITING",
        maxPlayers: 4,
      };

      const result = validateGame(gameData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Nome/título é obrigatório e deve ser uma string não vazia"
      );
    });

    it("should reject empty title", () => {
      const gameData = {
        title: "",
        status: "WAITING",
        maxPlayers: 4,
      };

      const result = validateGame(gameData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Nome/título é obrigatório e deve ser uma string não vazia"
      );
    });

    it("should reject invalid maxPlayers type", () => {
      const gameData = {
        title: "UNO Game",
        status: "WAITING",
        maxPlayers: "4",
      };

      const result = validateGame(gameData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Número máximo de jogadores deve ser entre 2 e 10"
      );
    });

    it("should reject maxPlayers less than 2", () => {
      const gameData = {
        title: "UNO Game",
        status: "WAITING",
        maxPlayers: 1,
      };

      const result = validateGame(gameData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Número máximo de jogadores deve ser entre 2 e 10"
      );
    });
  });

  describe("validateCard", () => {
    it("should validate valid card data", () => {
      const cardData = {
        color: "RED",
        value: "FIVE",
        gameId: "game-123",
      };

      const result = validateCard(cardData);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject card without color", () => {
      const cardData = {
        value: "FIVE",
        gameId: "game-123",
      };

      const result = validateCard(cardData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Cor é obrigatória e deve ser um dos valores: RED, BLUE, GREEN, YELLOW, WILD"
      );
    });

    it("should reject card without value", () => {
      const cardData = {
        color: "RED",
        gameId: "game-123",
      };

      const result = validateCard(cardData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Valor é obrigatório e deve ser um dos valores válidos: ZERO, ONE, TWO, THREE, FOUR, FIVE, SIX, SEVEN, EIGHT, NINE, SKIP, REVERSE, DRAW_TWO, WILD, WILD_DRAW_FOUR"
      );
    });

    it("should reject card without gameId", () => {
      const cardData = {
        color: "RED",
        value: "FIVE",
      };

      const result = validateCard(cardData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "ID do jogo é obrigatório e deve ser uma string"
      );
    });

    it("should reject invalid color", () => {
      const cardData = {
        color: "INVALID_COLOR",
        value: "FIVE",
        gameId: "game-123",
      };

      const result = validateCard(cardData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Cor é obrigatória e deve ser um dos valores: RED, BLUE, GREEN, YELLOW, WILD"
      );
    });

    it("should reject invalid value", () => {
      const cardData = {
        color: "RED",
        value: "INVALID_VALUE",
        gameId: "game-123",
      };

      const result = validateCard(cardData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Valor é obrigatório e deve ser um dos valores válidos: ZERO, ONE, TWO, THREE, FOUR, FIVE, SIX, SEVEN, EIGHT, NINE, SKIP, REVERSE, DRAW_TWO, WILD, WILD_DRAW_FOUR"
      );
    });

    it("should reject invalid gameId type", () => {
      const cardData = {
        color: "RED",
        value: "FIVE",
        gameId: 123,
      };

      const result = validateCard(cardData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "ID do jogo é obrigatório e deve ser uma string"
      );
    });
  });

  describe("validatePlayer", () => {
    it("should validate valid player data", () => {
      const playerData = {
        name: "John Doe",
        age: 25,
        email: "john@example.com",
      };

      const result = validatePlayer(playerData);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject player without name", () => {
      const playerData = {
        age: 25,
        email: "john@example.com",
      };

      const result = validatePlayer(playerData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Nome é obrigatório e deve ser uma string não vazia"
      );
    });

    it("should reject player without age", () => {
      const playerData = {
        name: "John Doe",
        email: "john@example.com",
      };

      const result = validatePlayer(playerData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Idade deve ser pelo menos 13 anos");
    });

    it("should reject player without email", () => {
      const playerData = {
        name: "John Doe",
        age: 25,
      };

      const result = validatePlayer(playerData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Email é obrigatório e deve ter um formato válido"
      );
    });

    it("should reject empty name", () => {
      const playerData = {
        name: "",
        age: 25,
        email: "john@example.com",
      };

      const result = validatePlayer(playerData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Nome é obrigatório e deve ser uma string não vazia"
      );
    });

    it("should reject invalid age type", () => {
      const playerData = {
        name: "John Doe",
        age: "25",
        email: "john@example.com",
      };

      const result = validatePlayer(playerData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Idade deve ser pelo menos 13 anos");
    });

    it("should reject age less than 13", () => {
      const playerData = {
        name: "John Doe",
        age: 12,
        email: "john@example.com",
      };

      const result = validatePlayer(playerData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Idade deve ser pelo menos 13 anos");
    });

    it("should reject invalid email format", () => {
      const playerData = {
        name: "John Doe",
        age: 25,
        email: "invalid-email",
      };

      const result = validatePlayer(playerData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Email é obrigatório e deve ter um formato válido"
      );
    });
  });

  describe("validateScore", () => {
    it("should validate valid score data", () => {
      const scoreData = {
        playerId: "player-123",
        gameId: "game-123",
        score: 100,
        position: 1,
      };

      const result = validateScore(scoreData);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject score without playerId", () => {
      const scoreData = {
        gameId: "game-123",
        score: 100,
        position: 1,
      };

      const result = validateScore(scoreData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "ID do jogador é obrigatório e deve ser uma string"
      );
    });

    it("should reject score without gameId", () => {
      const scoreData = {
        playerId: "player-123",
        score: 100,
        position: 1,
      };

      const result = validateScore(scoreData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "ID do jogo é obrigatório e deve ser uma string"
      );
    });

    it("should reject score without score value", () => {
      const scoreData = {
        playerId: "player-123",
        gameId: "game-123",
        position: 1,
      };

      const result = validateScore(scoreData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Pontuação é obrigatória e deve ser um número"
      );
    });

    it("should reject score without position", () => {
      const scoreData = {
        playerId: "player-123",
        gameId: "game-123",
        score: 100,
      };

      const result = validateScore(scoreData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Posição é obrigatória e deve ser um número"
      );
    });

    it("should reject invalid score type", () => {
      const scoreData = {
        playerId: "player-123",
        gameId: "game-123",
        score: "100",
        position: 1,
      };

      const result = validateScore(scoreData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Pontuação é obrigatória e deve ser um número"
      );
    });

    it("should reject invalid position type", () => {
      const scoreData = {
        playerId: "player-123",
        gameId: "game-123",
        score: 100,
        position: "1",
      };

      const result = validateScore(scoreData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Posição é obrigatória e deve ser um número"
      );
    });

    it("should reject negative score", () => {
      const scoreData = {
        playerId: "player-123",
        gameId: "game-123",
        score: -50,
        position: 1,
      };

      const result = validateScore(scoreData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Pontuação deve ser um número não negativo"
      );
    });

    it("should reject negative position", () => {
      const scoreData = {
        playerId: "player-123",
        gameId: "game-123",
        score: 100,
        position: -1,
      };

      const result = validateScore(scoreData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Posição deve ser um número não negativo"
      );
    });
  });
});
