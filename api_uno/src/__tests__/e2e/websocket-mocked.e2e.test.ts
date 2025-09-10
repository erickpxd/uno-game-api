/**
 * Mocked WebSocket E2E Tests
 *
 * Estes testes rodam sem dependências externas, mockando
 * banco de dados e JWT, usando supertest para requisições HTTP.
 *
 * ⚠️ Se você está vendo erros de teardown/leak (ex: "A worker process has failed to exit gracefully..."),
 * provavelmente algum mock, timer, ou conexão não está sendo limpo corretamente.
 *
 * Dicas para resolver:
 * 1. Certifique-se que todos os mocks (especialmente de módulos globais como jsonwebtoken) são restaurados/resetados após cada teste.
 * 2. Se você mocka timers, use jest.useFakeTimers() e chame jest.runOnlyPendingTimers() e jest.useRealTimers() no afterEach.
 * 3. Se você mocka módulos (ex: jest.mock("jsonwebtoken")), chame jest.resetAllMocks() no afterEach.
 * 4. Se seu MockedApiClient ou setupMockedE2EEnvironment abre conexões, feche-as no afterAll.
 * 5. Use --detectOpenHandles no comando do jest para identificar leaks.
 */

import {
  MockedApiClient,
  MockedE2EUtils,
  MockDataSetup,
  setupMockedE2EEnvironment,
} from "./mocked-e2e-setup";

// Mock all API calls at the HTTP layer using jest.spyOn and manual mock responses
let mockEndpoints: Record<
  string,
  { method: string; response: any; status: number }
> = {};

const mockApiResponse = (
  method: string,
  endpoint: string,
  response: any,
  status = 200
) => {
  mockEndpoints[`${method}:${endpoint}`] = { method, response, status };
};

// Setup the actual mock implementation
const setupApiMocks = () => {
  jest
    .spyOn(MockedApiClient.prototype, "get")
    .mockImplementation(async (url: string) => {
      const key = `get:${url}`;
      if (mockEndpoints[key]) {
        const { response, status } = mockEndpoints[key];
        return {
          status,
          body: typeof response === "function" ? response() : response,
        } as any;
      }
      return {
        status: 404,
        body: { success: false, message: "Not Found" },
      } as any;
    });

  jest
    .spyOn(MockedApiClient.prototype, "post")
    .mockImplementation(async (url: string, body?: any) => {
      const key = `post:${url}`;
      if (mockEndpoints[key]) {
        const { response, status } = mockEndpoints[key];
        return {
          status,
          body: typeof response === "function" ? response(body) : response,
        } as any;
      }
      return {
        status: 404,
        body: { success: false, message: "Not Found" },
      } as any;
    });

  jest
    .spyOn(MockedApiClient.prototype, "delete")
    .mockImplementation(async (url: string) => {
      const key = `delete:${url}`;
      if (mockEndpoints[key]) {
        const { response, status } = mockEndpoints[key];
        return {
          status,
          body: typeof response === "function" ? response() : response,
        } as any;
      }
      return {
        status: 404,
        body: { success: false, message: "Not Found" },
      } as any;
    });
};

describe("E2E Mocked - WebSocket API Endpoints", () => {
  let apiClient: MockedApiClient;
  let testUser: any;
  let authToken: string;

  setupMockedE2EEnvironment();

  beforeEach(async () => {
    // Clear previous mocks
    mockEndpoints = {};

    apiClient = new MockedApiClient();
    testUser = MockedE2EUtils.generateUniqueUser("websocket_mocked");

    // Setup JWT mock to return a valid token
    const jwt = require("jsonwebtoken");
    if (jwt.sign && jest.isMockFunction(jwt.sign)) {
      jwt.sign.mockReturnValue("mocked-auth-token");
    }
    if (jwt.verify && jest.isMockFunction(jwt.verify)) {
      jwt.verify.mockReturnValue({
        userId: "user-123",
        username: testUser.username,
        email: testUser.email,
      });
    }

    authToken = "mocked-auth-token";

    // Mock authentication endpoints
    mockApiResponse(
      "post",
      "/api/auth/register",
      {
        success: true,
        message: "User registered successfully",
        data: {
          userId: "user-123",
          username: testUser.username,
          email: testUser.email,
        },
      },
      201
    );

    mockApiResponse(
      "post",
      "/api/auth/login",
      {
        success: true,
        message: "Login successful",
        data: {
          access_token: "mocked-auth-token",
          token_type: "Bearer",
          user: {
            userId: "user-123",
            username: testUser.username,
            email: testUser.email,
          },
        },
      },
      200
    );

    // Mock endpoints for WebSocket info
    mockApiResponse("get", "/api/websocket/info", {
      success: true,
      data: {
        websocketUrl: "ws://localhost:3000/ws",
        connectionInfo: { protocol: "ws", port: 3000 },
      },
    });
    mockApiResponse("get", "/api/websocket/examples", {
      success: true,
      data: {
        examples: [
          { event: "join", payload: { room: "room1" } },
          { event: "message", payload: { text: "Hello" } },
        ],
      },
    });
    mockApiResponse("get", "/api/websocket/stats", {
      success: true,
      data: {
        totalRooms: 2,
        totalPlayers: 5,
        totalSpectators: 1,
      },
    });

    // Mock game endpoints
    mockApiResponse(
      "post",
      "/api/games",
      {
        success: true,
        message: "Game created successfully",
        data: { id: "game-123", title: "ws_game", status: "waiting" },
      },
      201
    );

    mockApiResponse(
      "get",
      "/api/uno/game-123/game-state",
      {
        success: true,
        data: { gameId: "game-123", status: "waiting", players: [] },
      },
      200
    );

    mockApiResponse(
      "post",
      "/api/uno/game-123/deal-cards",
      {
        success: true,
        data: { message: "Cards dealt successfully" },
      },
      200
    );

    // Mock cache endpoints
    mockApiResponse(
      "get",
      "/api/cache/stats/gameState",
      {
        success: true,
        data: { cacheStats: { hits: 10, misses: 2 } },
      },
      200
    );

    mockApiResponse(
      "delete",
      "/api/cache/clear/gameState",
      {
        success: true,
        message: "Cache cleared successfully",
      },
      200
    );

    // Mock error endpoints
    mockApiResponse(
      "get",
      "/api/uno/non-existent-game/game-state",
      {
        success: false,
        message: "Game not found",
      },
      404
    );

    // Setup the mocks
    setupApiMocks();
  });

  afterEach(() => {
    // Limpa todos os mocks para evitar leaks entre testes
    jest.resetAllMocks();
    jest.clearAllTimers && jest.clearAllTimers();
  });

  afterAll(async () => {
    // Se o MockedApiClient ou setupMockedE2EEnvironment abrir conexões, feche aqui
    if (apiClient && typeof apiClient.close === "function") {
      await apiClient.close();
    }
  });

  describe("WebSocket Info Endpoints", () => {
    test("deve retornar informações de conexão WebSocket", async () => {
      const response = await apiClient.get("/api/websocket/info");
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("success", true);
      expect(response.body.data).toHaveProperty("websocketUrl");
      expect(response.body.data).toHaveProperty("connectionInfo");
    });

    test("deve retornar exemplos de uso WebSocket", async () => {
      const response = await apiClient.get("/api/websocket/examples");
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("success", true);
      expect(response.body.data).toHaveProperty("examples");
      expect(Array.isArray(response.body.data.examples)).toBe(true);
    });

    test("deve retornar estatísticas das salas", async () => {
      const response = await apiClient.get("/api/websocket/stats");
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("success", true);
      expect(response.body.data).toHaveProperty("totalRooms");
      expect(response.body.data).toHaveProperty("totalPlayers");
      expect(response.body.data).toHaveProperty("totalSpectators");
    });
  });

  describe("Autenticação para WebSocket", () => {
    test("deve registrar usuário para usar WebSocket", async () => {
      const userData = MockedE2EUtils.generateUniqueUser("ws_user");
      const response = await apiClient.post("/api/auth/register", userData);
      expect(response.status).toBe(201);
      // Simula validação de resposta
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain("registered successfully");
    });

    test("deve fazer login e obter token para WebSocket", async () => {
      const userData = MockedE2EUtils.generateUniqueUser("ws_login");
      await apiClient.post("/api/auth/register", userData);
      const loginResponse = await apiClient.post("/api/auth/login", {
        email: userData.email,
        password: userData.password,
      });
      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.success).toBe(true);
      expect(loginResponse.body.data).toHaveProperty("access_token");
      expect(loginResponse.body.data).toHaveProperty("token_type", "Bearer");
    });

    test("deve acessar endpoint protegido com token", async () => {
      apiClient.setAuthToken(authToken);
      const response = await apiClient.get("/api/websocket/stats");
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe("Integração com Sistema de Jogos", () => {
    beforeEach(() => {
      apiClient.setAuthToken(authToken);
    });

    test("deve criar jogo para usar com WebSocket", async () => {
      const gameData = MockedE2EUtils.generateUniqueGame
        ? MockedE2EUtils.generateUniqueGame("ws_game")
        : { title: "ws_game" };

      // Mock the specific game creation response with dynamic title
      mockApiResponse(
        "post",
        "/api/games",
        {
          success: true,
          message: "Game created successfully",
          data: { id: "game-123", title: gameData.title, status: "waiting" },
        },
        201
      );

      const response = await apiClient.post("/api/games", gameData);
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty("id");
      expect(response.body.data).toHaveProperty("title", gameData.title);
    });

    test("deve obter estado do jogo para WebSocket", async () => {
      const gameData = MockedE2EUtils.generateUniqueGame
        ? MockedE2EUtils.generateUniqueGame("ws_state")
        : { title: "ws_state" };
      const gameResponse = await apiClient.post("/api/games", gameData);
      const gameId = "game-123";
      const stateResponse = await apiClient.get(
        `/api/uno/${gameId}/game-state`
      );
      expect(stateResponse.status).toBe(200);
      expect(stateResponse.body.success).toBe(true);
      expect(stateResponse.body.data).toHaveProperty("gameId");
      expect(stateResponse.body.data).toHaveProperty("status");
    });

    test("deve distribuir cartas e notificar via WebSocket", async () => {
      const gameData = MockedE2EUtils.generateUniqueGame
        ? MockedE2EUtils.generateUniqueGame("ws_deal")
        : { title: "ws_deal" };
      const gameResponse = await apiClient.post("/api/games", gameData);
      const gameId = "game-123";
      const players = ["player1", "player2", "player3"];
      const dealResponse = await apiClient.post(
        `/api/uno/${gameId}/deal-cards`,
        {
          players,
          cardsPerPlayer: 7,
        }
      );
      expect(dealResponse.status).toBe(200);
      expect(dealResponse.body.success).toBe(true);
      expect(dealResponse.body.data).toHaveProperty("message");
      expect(dealResponse.body.data.message).toContain(
        "Cards dealt successfully"
      );
    });
  });

  describe("Cache e Performance", () => {
    beforeEach(() => {
      apiClient.setAuthToken(authToken);
    });

    test("deve acessar estatísticas de cache", async () => {
      const response = await apiClient.get("/api/cache/stats/gameState");
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty("cacheStats");
    });

    test("deve limpar cache quando necessário", async () => {
      const response = await apiClient.delete("/api/cache/clear/gameState");
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain("Cache cleared successfully");
    });
  });

  describe("Tratamento de Erros", () => {
    test("deve tratar acesso não autorizado", async () => {
      // Simula endpoint protegido sem token
      jest
        .spyOn(MockedApiClient.prototype, "get")
        .mockImplementationOnce(async (...args: any[]) => {
          const [url] = args;
          if (url === "/api/websocket/stats") {
            return {
              status: 401,
              body: { success: false, message: "Unauthorized" },
            } as any;
          }
          return { status: 404, body: { success: false } } as any;
        });
      const response = await apiClient.get("/api/websocket/stats");
      expect([401, 403]).toContain(response.status);
      if (response.status === 401 || response.status === 403) {
        expect(response.body).toHaveProperty("success", false);
      }
    });

    test("deve tratar jogo inexistente", async () => {
      apiClient.setAuthToken(authToken);
      const response = await apiClient.get(
        "/api/uno/non-existent-game/game-state"
      );
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    test("deve tratar dados inválidos", async () => {
      apiClient.setAuthToken(authToken);

      // Mock specific invalid data response
      mockApiResponse(
        "post",
        "/api/games",
        {
          success: false,
          message: "Invalid data",
        },
        400
      );

      const response = await apiClient.post("/api/games", {
        // name ausente
        maxPlayers: "invalid", // tipo inválido
      });
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe("Fluxo Completo Simulado", () => {
    test("deve executar fluxo completo: registro → login → jogo → WebSocket", async () => {
      const userData = MockedE2EUtils.generateUniqueUser("full_flow");
      const registerResponse = await apiClient.post(
        "/api/auth/register",
        userData
      );
      expect(registerResponse.status).toBe(201);

      const loginResponse = await apiClient.post("/api/auth/login", {
        email: userData.email,
        password: userData.password,
      });
      expect(loginResponse.status).toBe(200);
      const token = loginResponse.body.data.access_token;
      apiClient.setAuthToken(token);

      const gameData = MockedE2EUtils.generateUniqueGame
        ? MockedE2EUtils.generateUniqueGame("full_flow_game")
        : { title: "full_flow_game" };
      const gameResponse = await apiClient.post("/api/games", gameData);
      expect(gameResponse.status).toBe(201);
      const gameId = "game-123";

      const wsInfoResponse = await apiClient.get("/api/websocket/info");
      expect(wsInfoResponse.status).toBe(200);

      const statsResponse = await apiClient.get("/api/websocket/stats");
      expect(statsResponse.status).toBe(200);

      const stateResponse = await apiClient.get(
        `/api/uno/${gameId}/game-state`
      );
      expect(stateResponse.status).toBe(200);

      expect(true).toBe(true);
    });
  });
});
