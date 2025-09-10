/**
 * Mocked E2E Setup
 *
 * This setup allows E2E tests to run without external dependencies
 * by mocking the HTTP server and database connections
 */

import request from "supertest";
import app from "../../app";

// Mock external dependencies
jest.mock("../../database/client", () => ({
  prisma: {
    $transaction: jest.fn(),
    user: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    player: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    game: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    gameState: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      delete: jest.fn(),
    },
    card: {
      create: jest.fn(),
      createMany: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    gameMove: {
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    score: {
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    apiTracking: {
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

// Mock WebSocket service
jest.mock("../../services/websocketService", () => {
  return jest.fn().mockImplementation(() => ({
    notifyGameStateUpdate: jest.fn(),
    notifyGameStarted: jest.fn(),
    notifyGameEnded: jest.fn(),
    notifyTurnChanged: jest.fn(),
    getRoomStats: jest.fn().mockReturnValue({
      totalRooms: 0,
      totalPlayers: 0,
      totalSpectators: 0,
      rooms: [],
    }),
    cleanupInactiveConnections: jest.fn(),
  }));
});

// Mock JWT operations
jest.mock("jsonwebtoken", () => ({
  sign: jest.fn().mockReturnValue("mocked-jwt-token"),
  verify: jest.fn().mockReturnValue({
    userId: "user-123",
    username: "testuser",
    email: "test@example.com",
  }),
}));

// Mock bcrypt
jest.mock("bcrypt", () => ({
  hash: jest.fn().mockResolvedValue("hashed-password"),
  compare: jest.fn().mockResolvedValue(true),
}));

// Mock AuthUtils directly
jest.mock("../../utils/auth", () => ({
  AuthUtils: {
    hashPassword: jest.fn().mockResolvedValue("hashed-password"),
    comparePassword: jest.fn().mockResolvedValue(true),
    generateToken: jest.fn().mockReturnValue("mocked-jwt-token"),
    verifyToken: jest.fn().mockReturnValue({
      userId: "user-123",
      username: "testuser",
      email: "test@example.com",
    }),
  },
  TokenBlacklist: {
    addToken: jest.fn().mockImplementation((token) => {
      // Store the token in a mock blacklist
      if (!(global as any).mockBlacklist) {
        (global as any).mockBlacklist = new Set();
      }
      (global as any).mockBlacklist.add(token);
    }),
    isTokenBlacklisted: jest.fn().mockImplementation((token) => {
      // Check if token is in mock blacklist
      if (!(global as any).mockBlacklist) {
        (global as any).mockBlacklist = new Set();
      }
      const isBlacklisted = (global as any).mockBlacklist.has(token);
      console.log(`Token ${token} is blacklisted: ${isBlacklisted}`);
      return isBlacklisted;
    }),
  },
}));

// Mock logger
jest.mock("../../utils/logger", () => ({
  logInfo: jest.fn(),
  logError: jest.fn(),
  logWarning: jest.fn(),
}));

// Mock config
jest.mock("../../config", () => ({
  config: {
    jwtSecret: "test-secret-key",
    port: 3000,
    nodeEnv: "test",
  },
}));

export interface MockedApiClient {
  get(endpoint: string): Promise<request.Response>;
  post(endpoint: string, body?: any): Promise<request.Response>;
  put(endpoint: string, body?: any): Promise<request.Response>;
  patch(endpoint: string, body?: any): Promise<request.Response>;
  delete(endpoint: string): Promise<request.Response>;
  setAuthToken(token: string): void;
  clearAuthToken(): void;
  close(): Promise<void>;
}

export class MockedApiClient implements MockedApiClient {
  private token?: string;

  setAuthToken(token: string) {
    this.token = token;
  }

  clearAuthToken() {
    this.token = undefined;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    return headers;
  }

  async get(endpoint: string): Promise<request.Response> {
    return request(app).get(endpoint).set(this.getHeaders());
  }

  async post(endpoint: string, body?: any): Promise<request.Response> {
    return request(app).post(endpoint).send(body).set(this.getHeaders());
  }

  async put(endpoint: string, body?: any): Promise<request.Response> {
    return request(app).put(endpoint).send(body).set(this.getHeaders());
  }

  async patch(endpoint: string, body?: any): Promise<request.Response> {
    return request(app).patch(endpoint).send(body).set(this.getHeaders());
  }

  async delete(endpoint: string): Promise<request.Response> {
    return request(app).delete(endpoint).set(this.getHeaders());
  }

  /**
   * Close any resources if needed (for compatibility with E2E test cleanup).
   * In this mocked setup, this is a no-op, but present for API compatibility.
   */
  async close(): Promise<void> {
    // No resources to close in the mocked client, but method is present for compatibility.
    return Promise.resolve();
  }
}

export class MockedE2EUtils {
  static generateUniqueUser(prefix: string = "testuser") {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);

    return {
      username: `${prefix}_${timestamp}_${random}`,
      email: `${prefix}_${timestamp}_${random}@test.com`,
      password: "TestPassword123!",
    };
  }

  static generateUniqueGame(prefix: string = "testgame") {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);

    return {
      title: `${prefix}_${timestamp}_${random}`,
      maxPlayers: 4,
      status: "WAITING",
    };
  }

  static validateApiResponse(
    response: request.Response,
    expectedSuccess: boolean = true
  ) {
    expect(response.body).toHaveProperty("success");
    expect(response.body.success).toBe(expectedSuccess);

    if (expectedSuccess) {
      expect(response.body).toHaveProperty("data");
      expect(response.body).toHaveProperty("message");
    } else {
      expect(response.body).toHaveProperty("errors");
      expect(Array.isArray(response.body.errors)).toBe(true);
    }
  }

  static extractApiData(responseBody: any) {
    return responseBody.data;
  }
}

// Mock data generators for common scenarios
export class MockDataSetup {
  // In-memory "database" for mocked data
  private static registeredUsers: Map<string, any> = new Map();
  private static createdGames: Map<string, any> = new Map();

  static clearMockData() {
    MockDataSetup.registeredUsers.clear();
    MockDataSetup.createdGames.clear();
  }

  static storeGame(gameId: string, gameData: any) {
    MockDataSetup.createdGames.set(gameId, gameData);
  }

  static getStoredGame(gameId: string) {
    return MockDataSetup.createdGames.get(gameId);
  }

  static setupUserMocks() {
    const { prisma } = require("../../database/client");

    prisma.user.create.mockImplementation((data: any) =>
      Promise.resolve({
        id: `user-${Date.now()}`,
        ...data.data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    prisma.user.findUnique.mockImplementation((query: any) => {
      if (query.where.email) {
        return Promise.resolve({
          id: "user-123",
          username: "testuser",
          email: query.where.email,
          password: "hashed-password",
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
      return Promise.resolve(null);
    });

    // Player model mocks (used by auth service)
    prisma.player.create.mockImplementation((data: any) => {
      const userData = data.data;
      const newUser = {
        id: `player-${Date.now()}`,
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Store user in our in-memory "database"
      MockDataSetup.registeredUsers.set(userData.email, newUser);

      return Promise.resolve(newUser);
    });

    prisma.player.findFirst.mockImplementation((query: any) => {
      // Check if user already exists (for registration validation)
      if (query.where && query.where.OR) {
        // Handle OR query for username or email
        for (const condition of query.where.OR) {
          if (
            condition.email &&
            MockDataSetup.registeredUsers.has(condition.email)
          ) {
            return Promise.resolve(
              MockDataSetup.registeredUsers.get(condition.email)
            );
          }
          if (condition.username) {
            // Check by username
            for (const [
              email,
              user,
            ] of MockDataSetup.registeredUsers.entries()) {
              if (user.username === condition.username) {
                return Promise.resolve(user);
              }
            }
          }
        }
      }
      return Promise.resolve(null);
    });

    prisma.player.findUnique.mockImplementation((query: any) => {
      if (
        query.where.email &&
        MockDataSetup.registeredUsers.has(query.where.email)
      ) {
        const user = MockDataSetup.registeredUsers.get(query.where.email);
        return Promise.resolve(user);
      }
      return Promise.resolve(null);
    });

    return prisma;
  }

  static setupGameMocks() {
    const { prisma } = require("../../database/client");

    prisma.game.create.mockImplementation((data: any) => {
      const gameId = `game-${Date.now()}`;
      const gameData = {
        id: gameId,
        ...data.data,
        status: "WAITING",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Store the created game
      MockDataSetup.storeGame(gameId, gameData);

      return Promise.resolve(gameData);
    });

    prisma.game.findMany.mockResolvedValue([]);

    prisma.game.findUnique.mockImplementation((query: any) => {
      // Simular que o jogo foi encontrado com os dados que foram criados
      const mockGame = MockDataSetup.getStoredGame(query.where.id);
      if (mockGame) {
        // Return with all required relations for UNO game functionality
        return Promise.resolve({
          ...mockGame,
          cards: [],
          topCard: {
            id: "top-card-1",
            color: "RED",
            value: "5",
          },
          gameStates: [
            {
              id: "state-1",
              playerId: "player-1",
              player: { username: "Player1" },
              cardsInHand: 7,
              hasCalledUno: false,
            },
          ],
          scores: [
            {
              id: "score-1",
              playerId: "player-1",
              player: { username: "Player1" },
              score: 0,
              position: 1,
            },
          ],
          gameMoves: [
            {
              id: "move-1",
              playerId: "player-1",
              player: { username: "Player1" },
              description: "Cartas distribuídas",
              timestamp: new Date(),
            },
          ],
        });
      }
      return Promise.resolve(null);
    });

    return prisma;
  }

  static setupUnoGameMocks() {
    const { prisma } = require("../../database/client");

    // Mock card operations
    prisma.card.create.mockImplementation((data: any) =>
      Promise.resolve({
        id: `card-${Date.now()}-${Math.random()}`,
        ...data.data,
        createdAt: new Date(),
      })
    );

    prisma.card.findMany.mockResolvedValue([
      {
        id: "card-1",
        color: "RED",
        value: "5",
        gameId: "game-123",
        position: "HAND",
        playerId: "player1",
      },
    ]);

    // Mock game operations
    prisma.game.update.mockImplementation((data: any) =>
      Promise.resolve({
        id: data.where.id,
        title: "Mock Game",
        status: data.data.status || "ACTIVE",
        maxPlayers: 4,
        topCardId: data.data.topCardId || "card-1",
        currentPlayerId: data.data.currentPlayerId || null,
        turnNumber: data.data.turnNumber || 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    // Mock game state operations
    prisma.gameState.findFirst.mockResolvedValue({
      id: "state-1",
      gameId: "game-123",
      currentPlayer: "player1",
      direction: "CLOCKWISE",
      topCard: JSON.stringify({ color: "RED", value: "5" }),
      turnOrder: JSON.stringify(["player1", "player2"]),
    });

    prisma.gameState.findMany.mockResolvedValue([
      {
        id: "state-1",
        gameId: "game-123",
        playerId: "player1",
        cardsInHand: 7,
        hasCalledUno: false,
      },
    ]);

    prisma.gameState.update.mockResolvedValue({
      id: "state-1",
      gameId: "game-123",
      playerId: "player1",
      hasCalledUno: true,
    });

    prisma.gameState.updateMany.mockResolvedValue({ count: 1 });

    // Mock game moves
    prisma.gameMove.create.mockResolvedValue({
      id: `move-${Date.now()}`,
      gameId: "game-123",
      playerId: "player1",
      moveType: "DRAW_CARD",
      description: "Mock move",
      turnNumber: 1,
      createdAt: new Date(),
    });

    prisma.gameMove.findMany.mockResolvedValue([
      {
        id: "move-1",
        gameId: "game-123",
        playerId: "player1",
        moveType: "DEAL_CARDS",
        description: "Cards dealt",
        turnNumber: 1,
        createdAt: new Date(),
      },
    ]);

    // Mock score operations
    prisma.score.findMany.mockResolvedValue([
      {
        id: "score-1",
        gameId: "game-123",
        playerId: "player1",
        score: 100,
      },
    ]);

    return prisma;
  }
}

// Global setup function for mocked E2E tests
export function setupMockedE2EEnvironment() {
  beforeAll(() => {
    // Set test environment
    process.env.NODE_ENV = "test";
    process.env.JWT_SECRET = "test-secret-key";
  });

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Setup AuthUtils mocks explicitly
    const { AuthUtils } = require("../../utils/auth");
    AuthUtils.hashPassword.mockResolvedValue("hashed-password");
    AuthUtils.comparePassword.mockResolvedValue(true);
    AuthUtils.generateToken.mockReturnValue("mocked-jwt-token");
    AuthUtils.verifyToken.mockReturnValue({
      userId: "user-123",
      username: "testuser",
      email: "test@example.com",
    });

    // AuthService will use Prisma mocks automatically

    // Setup default mocks
    MockDataSetup.setupUserMocks();
    MockDataSetup.setupGameMocks();
    MockDataSetup.setupUnoGameMocks();
  });

  afterEach(() => {
    // Reset mocks after each test
    jest.resetAllMocks();
  });

  afterAll(() => {
    // Cleanup
    jest.restoreAllMocks();
  });
}
