import { Request, Response } from "express";
import { AuthController } from "../../controllers/authController";
import { AuthService } from "../../services/authService";
import { AuthenticatedRequest } from "../../middleware/authMiddleware";

// Mock do AuthService
jest.mock("../../services/authService");
const mockAuthService = AuthService as jest.Mocked<typeof AuthService>;

describe("AuthController", () => {
  let authController: AuthController;
  let mockRequest: Partial<AuthenticatedRequest>;
  let mockResponse: Partial<Response>;
  let mockNext: jest.Mock;

  beforeEach(() => {
    authController = new AuthController();
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    mockNext = jest.fn();
    jest.clearAllMocks();
  });

  describe("register", () => {
    it("deve registrar usuário com sucesso", async () => {
      const userData = {
        username: "testuser",
        email: "test@email.com",
        password: "password123",
        name: "Test User",
        age: 25,
      };

      mockRequest.body = userData;
      mockAuthService.registerUser.mockResolvedValue({
        message: "User registered successfully",
      });

      await authController.register(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockAuthService.registerUser).toHaveBeenCalledWith({
        username: userData.username,
        email: userData.email,
        password: userData.password,
      });
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: { message: "User registered successfully" },
        message: "User registered successfully",
        errors: [],
      });
    });

    it("deve retornar 400 quando campos obrigatórios estão faltando", async () => {
      mockRequest.body = { username: "testuser" }; // Faltando email e password

      await authController.register(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockAuthService.registerUser).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Username, email, and password are required"],
      });
    });

    it("deve retornar 409 quando usuário já existe", async () => {
      const userData = {
        username: "testuser",
        email: "test@email.com",
        password: "password123",
      };

      mockRequest.body = userData;
      mockAuthService.registerUser.mockRejectedValue(
        new Error("User already exists")
      );

      await authController.register(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["User already exists"],
      });
    });

    it("deve retornar 500 para outros erros", async () => {
      const userData = {
        username: "testuser",
        email: "test@email.com",
        password: "password123",
      };

      mockRequest.body = userData;
      mockAuthService.registerUser.mockRejectedValue(
        new Error("Database error")
      );

      await authController.register(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Internal server error"],
      });
    });
  });

  describe("login", () => {
    it("deve fazer login com sucesso", async () => {
      const loginData = {
        email: "test@email.com",
        password: "password123",
      };

      mockRequest.body = loginData;
      mockAuthService.loginUser.mockResolvedValue({
        access_token: "jwt.token.123",
        token_type: "Bearer",
      });

      await authController.login(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockAuthService.loginUser).toHaveBeenCalledWith(loginData);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: {
          access_token: "jwt.token.123",
          token_type: "Bearer",
        },
        message: "Login successful",
        errors: [],
      });
    });

    it("deve retornar 400 quando email ou password estão faltando", async () => {
      mockRequest.body = { email: "test@email.com" }; // Faltando password

      await authController.login(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockAuthService.loginUser).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Email and password are required"],
      });
    });

    it("deve retornar 401 quando credenciais são inválidas", async () => {
      const loginData = {
        email: "test@email.com",
        password: "wrongpassword",
      };

      mockRequest.body = loginData;
      mockAuthService.loginUser.mockRejectedValue(
        new Error("Invalid credentials")
      );

      await authController.login(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Invalid credentials"],
      });
    });

    it("deve retornar 500 para outros erros", async () => {
      const loginData = {
        email: "test@email.com",
        password: "password123",
      };

      mockRequest.body = loginData;
      mockAuthService.loginUser.mockRejectedValue(new Error("Database error"));

      await authController.login(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Internal server error"],
      });
    });
  });

  describe("logout", () => {
    it("deve fazer logout com sucesso", async () => {
      mockRequest.headers = { authorization: "Bearer jwt.token.123" };
      mockAuthService.logoutUser.mockResolvedValue({
        message: "User logged out successfully",
      });

      await authController.logout(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockAuthService.logoutUser).toHaveBeenCalledWith("jwt.token.123");
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: { message: "User logged out successfully" },
        message: "User logged out successfully",
        errors: [],
      });
    });

    it("deve retornar 401 quando authorization header está faltando", async () => {
      mockRequest.headers = {};

      await authController.logout(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockAuthService.logoutUser).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Access token is required"],
      });
    });

    it("deve retornar 401 quando authorization header é string vazia", async () => {
      mockRequest.headers = { authorization: "" };

      await authController.logout(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockAuthService.logoutUser).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Access token is required"],
      });
    });

    it("deve retornar 500 para outros erros", async () => {
      mockRequest.headers = { authorization: "Bearer jwt.token.123" };
      mockAuthService.logoutUser.mockRejectedValue(new Error("Database error"));

      await authController.logout(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Internal server error"],
      });
    });
  });

  describe("getProfile", () => {
    it("deve obter perfil do usuário com sucesso", async () => {
      const userId = "user123";
      const userProfile = {
        id: userId,
        username: "testuser",
        email: "test@email.com",
        name: "Test User",
        age: 25,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRequest.user = { userId, username: "testuser" };
      mockAuthService.getUserProfile.mockResolvedValue(userProfile);

      await authController.getProfile(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockAuthService.getUserProfile).toHaveBeenCalledWith(userId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: userProfile,
        message: "User profile retrieved successfully",
        errors: [],
      });
    });

    it("deve retornar 401 quando usuário não está autenticado", async () => {
      mockRequest.user = undefined;

      await authController.getProfile(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockAuthService.getUserProfile).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["User not authenticated"],
      });
    });

    it("deve retornar 404 quando usuário não é encontrado", async () => {
      const userId = "nonexistent";
      mockRequest.user = { userId, username: "testuser" };
      mockAuthService.getUserProfile.mockRejectedValue(
        new Error("User not found")
      );

      await authController.getProfile(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["User not found"],
      });
    });

    it("deve retornar 500 para outros erros", async () => {
      const userId = "user123";
      mockRequest.user = { userId, username: "testuser" };
      mockAuthService.getUserProfile.mockRejectedValue(
        new Error("Database error")
      );

      await authController.getProfile(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Internal server error"],
      });
    });
  });
});
