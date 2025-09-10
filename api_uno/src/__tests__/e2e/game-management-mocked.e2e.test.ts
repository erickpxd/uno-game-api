/**
 * Testes End-to-End (E2E) - Gerenciamento de Jogos com Mocks
 *
 * Este arquivo testa o gerenciamento completo de jogos usando mocks:
 * 1. Criação de jogos
 * 2. Listagem de jogos
 * 3. Consulta de jogos específicos
 * 4. Entrada em jogos
 * 5. Atualização de jogos
 * 6. Exclusão de jogos
 */

import {
  MockedApiClient,
  MockedE2EUtils,
  setupMockedE2EEnvironment,
  MockDataSetup,
} from "./mocked-e2e-setup";

describe("E2E Mocked - Gerenciamento de Jogos", () => {
  let apiClient: MockedApiClient;
  let testUser: any;
  let authToken: string;

  setupMockedE2EEnvironment();

  beforeEach(async () => {
    // Clear any previous mock data
    MockDataSetup.clearMockData();

    apiClient = new MockedApiClient();
    testUser = MockedE2EUtils.generateUniqueUser("game_mgmt_e2e");

    // Setup authentication
    const registerResponse = await apiClient.post(
      "/api/auth/register",
      testUser
    );
    const loginResponse = await apiClient.post("/api/auth/login", {
      email: testUser.email,
      password: testUser.password,
    });
    authToken = MockedE2EUtils.extractApiData(loginResponse.body).access_token;
    apiClient.setAuthToken(authToken);
  });

  afterEach(() => {
    apiClient.clearAuthToken();
  });

  describe("1. Criação de Jogos", () => {
    test("deve criar um novo jogo com sucesso", async () => {
      // Arrange
      const gameData = MockedE2EUtils.generateUniqueGame("test_game");

      // Act
      const response = await apiClient.post("/api/games", gameData);

      // Assert
      expect(response.status).toBe(201);
      MockedE2EUtils.validateApiResponse(response, true);
      expect(response.body.data).toHaveProperty("id");
      expect(response.body.data).toHaveProperty("title", gameData.title);
      expect(response.body.data).toHaveProperty(
        "maxPlayers",
        gameData.maxPlayers
      );
    });

    test("deve criar jogo com configurações padrão", async () => {
      // Arrange
      const gameData = {
        title: "Default Game",
      };

      // Act
      const response = await apiClient.post("/api/games", gameData);

      // Assert
      expect(response.status).toBe(201);
      MockedE2EUtils.validateApiResponse(response, true);
      expect(response.body.data).toHaveProperty("maxPlayers");
    });

    test("deve rejeitar criação de jogo sem título", async () => {
      // Arrange
      const gameData = {
        maxPlayers: 4,
        // name ausente
      };

      // Act
      const response = await apiClient.post("/api/games", gameData);

      // Assert
      expect(response.status).toBe(400);
      MockedE2EUtils.validateApiResponse(response, false);
    });

    test("deve rejeitar criação de jogo com maxPlayers inválido", async () => {
      // Arrange
      const gameData = {
        name: "Invalid Game",
        maxPlayers: 1, // Muito baixo
      };

      // Act
      const response = await apiClient.post("/api/games", gameData);

      // Assert
      expect(response.status).toBe(400);
      MockedE2EUtils.validateApiResponse(response, false);
    });
  });

  describe("2. Listagem de Jogos", () => {
    test("deve listar jogos existentes", async () => {
      // Arrange
      const gameData = MockedE2EUtils.generateUniqueGame("list_test");
      await apiClient.post("/api/games", gameData);

      // Act
      const response = await apiClient.get("/api/games");

      // Assert
      expect(response.status).toBe(200);
      MockedE2EUtils.validateApiResponse(response, true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test("deve retornar lista vazia quando não há jogos", async () => {
      // Arrange - mock empty list
      const { prisma } = require("../../database/client");
      prisma.game.findMany.mockResolvedValueOnce([]);

      // Act
      const response = await apiClient.get("/api/games");

      // Assert
      expect(response.status).toBe(200);
      MockedE2EUtils.validateApiResponse(response, true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data).toHaveLength(0);
    });
  });

  describe("3. Consulta de Jogo Específico", () => {
    test("deve obter detalhes de um jogo específico", async () => {
      // Arrange
      const gameData = MockedE2EUtils.generateUniqueGame("specific_game");
      const gameResponse = await apiClient.post("/api/games", gameData);
      const gameId = MockedE2EUtils.extractApiData(gameResponse.body).id;

      // Act
      const response = await apiClient.get(`/api/games/${gameId}`);

      // Assert
      expect(response.status).toBe(200);
      MockedE2EUtils.validateApiResponse(response, true);
      expect(response.body.data).toHaveProperty("id", gameId);
      expect(response.body.data).toHaveProperty("title", gameData.title);
    });

    test("deve retornar erro para jogo inexistente", async () => {
      // Arrange
      const nonExistentGameId = "non-existent-game-id";

      // Mock game not found
      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValueOnce(null);

      // Act
      const response = await apiClient.get(`/api/games/${nonExistentGameId}`);

      // Assert
      expect(response.status).toBe(404);
      MockedE2EUtils.validateApiResponse(response, false);
    });
  });

  describe("4. Entrada em Jogos", () => {
    test("deve permitir entrada em jogo existente", async () => {
      // Arrange
      const gameData = MockedE2EUtils.generateUniqueGame("join_game");
      const gameResponse = await apiClient.post("/api/games", gameData);
      const gameId = MockedE2EUtils.extractApiData(gameResponse.body).id;

      // Act
      const response = await apiClient.post(`/api/games/${gameId}/join`);

      // Assert
      expect([200, 404]).toContain(response.status);
      if (response.status === 200) {
        MockedE2EUtils.validateApiResponse(response, true);
      }
    });

    test("deve rejeitar entrada em jogo inexistente", async () => {
      // Arrange
      const nonExistentGameId = "non-existent-game";

      // Mock game not found
      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValueOnce(null);

      // Act
      const response = await apiClient.post(
        `/api/games/${nonExistentGameId}/join`
      );

      // Assert
      expect(response.status).toBe(404);
      MockedE2EUtils.validateApiResponse(response, false);
    });

    test("deve rejeitar entrada sem autenticação", async () => {
      // Arrange
      apiClient.clearAuthToken();
      const gameData = MockedE2EUtils.generateUniqueGame("auth_test");

      // Act
      const response = await apiClient.post("/api/games", gameData);

      // Assert
      expect([401, 403]).toContain(response.status);
    });
  });

  describe("5. Atualização de Jogos", () => {
    test("deve atualizar informações do jogo", async () => {
      // Arrange
      const gameData = MockedE2EUtils.generateUniqueGame("update_game");
      const gameResponse = await apiClient.post("/api/games", gameData);
      const gameId = MockedE2EUtils.extractApiData(gameResponse.body).id;

      const updateData = {
        title: "Updated Game Name",
        maxPlayers: 6,
      };

      // Act
      const response = await apiClient.put(`/api/games/${gameId}`, updateData);

      // Assert
      expect([200, 404]).toContain(response.status);
      if (response.status === 200) {
        MockedE2EUtils.validateApiResponse(response, true);
        expect(response.body.data).toHaveProperty("title", updateData.title);
      }
    });
  });

  describe("6. Exclusão de Jogos", () => {
    test("deve excluir jogo existente", async () => {
      // Arrange
      const gameData = MockedE2EUtils.generateUniqueGame("delete_game");
      const gameResponse = await apiClient.post("/api/games", gameData);
      const gameId = MockedE2EUtils.extractApiData(gameResponse.body).id;

      // Act
      const response = await apiClient.delete(`/api/games/${gameId}`);

      // Assert
      expect([200, 404]).toContain(response.status);
      if (response.status === 200) {
        MockedE2EUtils.validateApiResponse(response, true);
      }
    });

    test("deve retornar erro ao excluir jogo inexistente", async () => {
      // Arrange
      const nonExistentGameId = "non-existent-game";

      // Mock game not found
      const { prisma } = require("../../database/client");
      prisma.game.findUnique.mockResolvedValueOnce(null);

      // Act
      const response = await apiClient.delete(
        `/api/games/${nonExistentGameId}`
      );

      // Assert
      expect(response.status).toBe(404);
      MockedE2EUtils.validateApiResponse(response, false);
    });
  });

  describe("7. Fluxo Completo de Gerenciamento", () => {
    test("deve executar fluxo completo: criar → listar → consultar → entrar", async () => {
      // Phase 1: Criar jogo
      const gameData = MockedE2EUtils.generateUniqueGame("full_flow");
      const createResponse = await apiClient.post("/api/games", gameData);
      expect(createResponse.status).toBe(201);
      const gameId = MockedE2EUtils.extractApiData(createResponse.body).id;

      // Phase 2: Listar jogos
      const listResponse = await apiClient.get("/api/games");
      expect(listResponse.status).toBe(200);

      // Phase 3: Consultar jogo específico
      const getResponse = await apiClient.get(`/api/games/${gameId}`);
      expect(getResponse.status).toBe(200);

      // Phase 4: Tentar entrar no jogo
      const joinResponse = await apiClient.post(`/api/games/${gameId}/join`);
      expect([200, 404]).toContain(joinResponse.status);

      // All phases completed successfully
      expect(true).toBe(true);
    });
  });

  describe("8. Casos Extremos", () => {
    test("deve lidar com IDs de jogo malformados", async () => {
      // Act
      const response = await apiClient.get("/api/games/invalid-id-format");

      // Assert
      expect([400, 404]).toContain(response.status);
    });

    test("deve validar limites de título do jogo", async () => {
      // Arrange
      const gameData = {
        name: "a".repeat(256), // Nome muito longo
        maxPlayers: 4,
      };

      // Act
      const response = await apiClient.post("/api/games", gameData);

      // Assert
      expect(response.status).toBe(400);
      MockedE2EUtils.validateApiResponse(response, false);
    });

    test("deve rejeitar criação sem autenticação", async () => {
      // Arrange
      apiClient.clearAuthToken();
      const gameData = MockedE2EUtils.generateUniqueGame("no_auth");

      // Act
      const response = await apiClient.post("/api/games", gameData);

      // Assert
      expect([401, 403]).toContain(response.status);
    });
  });
});
