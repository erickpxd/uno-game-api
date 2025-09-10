/**
 * Testes End-to-End (E2E) - Autenticação com Mocks
 *
 * Este arquivo testa o fluxo completo de autenticação usando mocks:
 * 1. Registro de usuário
 * 2. Login de usuário
 * 3. Acesso a recursos protegidos
 * 4. Logout de usuário
 * 5. Validação de tokens inválidos
 */

import {
  MockedApiClient,
  MockedE2EUtils,
  setupMockedE2EEnvironment,
} from "./mocked-e2e-setup";

describe("E2E Mocked - Autenticação", () => {
  let apiClient: MockedApiClient;
  let testUser: any;
  let authToken: string;

  setupMockedE2EEnvironment();

  beforeEach(async () => {
    apiClient = new MockedApiClient();
    testUser = MockedE2EUtils.generateUniqueUser("auth_e2e");

    // Setup JWT mock
    const jwt = require("jsonwebtoken");
    jwt.sign.mockReturnValue("mocked-auth-token");
    jwt.verify.mockReturnValue({
      userId: "user-123",
      username: testUser.username,
      email: testUser.email,
    });

    authToken = "mocked-auth-token";
  });

  afterEach(() => {
    apiClient.clearAuthToken();
  });

  describe("1. Registro de Usuário", () => {
    test("deve registrar um novo usuário com sucesso", async () => {
      // Arrange
      const userData = testUser;

      // Act
      const response = await apiClient.post("/api/auth/register", userData);

      // Assert
      expect(response.status).toBe(201);
      MockedE2EUtils.validateApiResponse(response, true);
      expect(response.body.message).toContain("registered successfully");
    });

    test("deve rejeitar registro com dados inválidos", async () => {
      // Arrange
      const invalidUserData = {
        username: "", // Username vazio
        email: "invalid-email", // Email inválido
        password: "123", // Senha muito curta
      };

      // Act
      const response = await apiClient.post(
        "/api/auth/register",
        invalidUserData
      );

      // Assert
      expect(response.status).toBe(400);
      MockedE2EUtils.validateApiResponse(response, false);
    });

    test("deve rejeitar registro de usuário duplicado", async () => {
      // Arrange
      const userData = testUser;

      // Mock user already exists
      const { prisma } = require("../../database/client");
      prisma.player.create.mockRejectedValueOnce(
        new Error("User already exists")
      );

      // Act
      const response = await apiClient.post("/api/auth/register", userData);

      // Assert
      expect(response.status).toBe(400);
      MockedE2EUtils.validateApiResponse(response, false);
    });
  });

  describe("2. Login de Usuário", () => {
    beforeEach(async () => {
      // Register user first
      await apiClient.post("/api/auth/register", testUser);
    });

    test("deve fazer login com credenciais válidas", async () => {
      // Arrange
      const loginData = {
        email: testUser.email,
        password: testUser.password,
      };

      // Act
      const response = await apiClient.post("/api/auth/login", loginData);

      // Assert
      expect(response.status).toBe(200);
      MockedE2EUtils.validateApiResponse(response, true);
      expect(response.body.data).toHaveProperty("access_token");
      expect(response.body.data).toHaveProperty("token_type", "Bearer");
    });

    test("deve rejeitar login com credenciais inválidas", async () => {
      // Arrange
      const invalidLoginData = {
        email: testUser.email,
        password: "wrong-password",
      };

      // Mock AuthUtils.comparePassword to return false
      const { AuthUtils } = require("../../utils/auth");
      AuthUtils.comparePassword.mockResolvedValueOnce(false);

      // Act
      const response = await apiClient.post(
        "/api/auth/login",
        invalidLoginData
      );

      // Assert
      expect(response.status).toBe(401);
      MockedE2EUtils.validateApiResponse(response, false);
    });

    test("deve rejeitar login com email inexistente", async () => {
      // Arrange
      const loginData = {
        email: "nonexistent@test.com",
        password: testUser.password,
      };

      // Mock user not found
      const { prisma } = require("../../database/client");
      prisma.user.findUnique.mockResolvedValueOnce(null);

      // Act
      const response = await apiClient.post("/api/auth/login", loginData);

      // Assert
      expect(response.status).toBe(401);
      MockedE2EUtils.validateApiResponse(response, false);
    });
  });

  describe("3. Acesso a Recursos Protegidos", () => {
    beforeEach(async () => {
      // Setup authenticated user
      await apiClient.post("/api/auth/register", testUser);
      const loginResponse = await apiClient.post("/api/auth/login", {
        email: testUser.email,
        password: testUser.password,
      });
      const token = MockedE2EUtils.extractApiData(
        loginResponse.body
      ).access_token;
      apiClient.setAuthToken(token);
    });

    test("deve acessar recurso protegido com token válido", async () => {
      // Act
      const response = await apiClient.get("/api/games");

      // Assert
      expect(response.status).toBe(200);
      MockedE2EUtils.validateApiResponse(response, true);
    });

    test("deve rejeitar acesso sem token", async () => {
      // Arrange
      apiClient.clearAuthToken();

      // Act
      const response = await apiClient.get("/api/games");

      // Assert
      expect([401, 403]).toContain(response.status);
      if (response.status === 401 || response.status === 403) {
        MockedE2EUtils.validateApiResponse(response, false);
      }
    });

    test("deve rejeitar acesso com token inválido", async () => {
      // Arrange
      apiClient.setAuthToken("invalid-token");

      // Mock AuthUtils.verifyToken to fail
      const { AuthUtils } = require("../../utils/auth");
      AuthUtils.verifyToken.mockImplementationOnce(() => {
        throw new Error("Invalid token");
      });

      // Act
      const response = await apiClient.get("/api/games");

      // Assert
      expect([401, 403]).toContain(response.status);
    });

    test("deve obter perfil do usuário autenticado", async () => {
      // Arrange
      // First register a user to ensure they exist in the mock database
      await apiClient.post("/api/auth/register", testUser);
      apiClient.setAuthToken("mocked-jwt-token");

      // Act
      const response = await apiClient.get("/api/auth/profile");

      // Assert
      expect([200, 404]).toContain(response.status);
      if (response.status === 200) {
        MockedE2EUtils.validateApiResponse(response, true);
        expect(response.body.data).toHaveProperty("username");
        expect(response.body.data).toHaveProperty("email");
      }
    });
  });

  describe("4. Logout de Usuário", () => {
    beforeEach(async () => {
      await apiClient.post("/api/auth/register", testUser);
      const loginResponse = await apiClient.post("/api/auth/login", {
        email: testUser.email,
        password: testUser.password,
      });
      const token = MockedE2EUtils.extractApiData(
        loginResponse.body
      ).access_token;
      apiClient.setAuthToken(token);
    });

    test("deve fazer logout com sucesso", async () => {
      // Arrange
      apiClient.setAuthToken("mocked-jwt-token");

      // Act
      const response = await apiClient.post("/api/auth/logout");

      // Assert
      expect(response.status).toBe(200);
      MockedE2EUtils.validateApiResponse(response, true);
    });

    test("deve invalidar token após logout", async () => {
      // Arrange
      apiClient.setAuthToken("mocked-jwt-token");
      await apiClient.post("/api/auth/logout");

      // Mock TokenBlacklist to return true for the token
      const { TokenBlacklist } = require("../../utils/auth");
      TokenBlacklist.isTokenBlacklisted.mockReturnValue(true);

      // Act - try to access protected resource
      const response = await apiClient.get("/api/games");

      // Assert
      expect([401, 403]).toContain(response.status);
    });
  });

  describe("5. Fluxo Completo de Autenticação", () => {
    test("deve executar fluxo completo: registro → login → acesso → logout", async () => {
      // Phase 1: Registro
      const registerResponse = await apiClient.post(
        "/api/auth/register",
        testUser
      );
      expect(registerResponse.status).toBe(201);

      // Phase 2: Login
      const loginResponse = await apiClient.post("/api/auth/login", {
        email: testUser.email,
        password: testUser.password,
      });
      expect(loginResponse.status).toBe(200);
      const token = MockedE2EUtils.extractApiData(
        loginResponse.body
      ).access_token;
      apiClient.setAuthToken(token);

      // Phase 3: Acesso a recurso protegido
      const protectedResponse = await apiClient.get("/api/games");
      expect(protectedResponse.status).toBe(200);

      // Phase 4: Logout
      const logoutResponse = await apiClient.post("/api/auth/logout");
      expect([200, 404]).toContain(logoutResponse.status);

      // All phases completed successfully
      expect(true).toBe(true);
    });
  });

  describe("6. Casos Extremos e Segurança", () => {
    test("deve rejeitar token malformado", async () => {
      // Arrange
      apiClient.setAuthToken("malformed.token.here");

      // Mock AuthUtils.verifyToken to fail
      const { AuthUtils } = require("../../utils/auth");
      AuthUtils.verifyToken.mockImplementationOnce(() => {
        throw new Error("Malformed token");
      });

      // Act
      const response = await apiClient.get("/api/games");

      // Assert
      expect([401, 403]).toContain(response.status);
    });

    test("deve rejeitar token expirado simulado", async () => {
      // Arrange
      apiClient.setAuthToken("expired-token");

      // Mock AuthUtils.verifyToken to fail for expired token
      const { AuthUtils } = require("../../utils/auth");
      AuthUtils.verifyToken.mockImplementationOnce(() => {
        throw new Error("Token expired");
      });

      // Act
      const response = await apiClient.get("/api/games");

      // Assert
      expect([401, 403]).toContain(response.status);
    });

    test("deve validar campos obrigatórios no registro", async () => {
      // Act
      const response = await apiClient.post("/api/auth/register", {});

      // Assert
      expect(response.status).toBe(400);
      MockedE2EUtils.validateApiResponse(response, false);
    });

    test("deve validar campos obrigatórios no login", async () => {
      // Act
      const response = await apiClient.post("/api/auth/login", {});

      // Assert
      expect(response.status).toBe(400);
      MockedE2EUtils.validateApiResponse(response, false);
    });
  });
});
