import { Request, Response } from "express";
import { AuthController } from "../../controllers/authController";
import { AuthService } from "../../services/authService";

// Mock do AuthService
jest.mock("../../services/authService");

describe("AuthController", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;
  let authController: AuthController;

  beforeEach(() => {
    mockJson = jest.fn().mockReturnThis();
    mockStatus = jest.fn().mockReturnThis();

    mockResponse = {
      json: mockJson,
      status: mockStatus,
    };

    authController = new AuthController();
  });

  describe("register", () => {
    beforeEach(() => {
      mockRequest = {
        body: {
          username: "testuser",
          email: "test@example.com",
          password: "password123",
        },
      };
    });

    it("should register user successfully", async () => {
      const mockResult = {
        message: "User registered successfully",
      };

      (AuthService.registerUser as jest.Mock).mockResolvedValue(mockResult);

      await authController.register(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(201);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "User registered successfully",
        errors: [],
      });
    });

    it("should handle missing username", async () => {
      mockRequest = {
        body: {
          email: "test@example.com",
          password: "password123",
        },
      };

      await authController.register(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Username, email, and password are required"],
      });
    });

    it("should handle missing email", async () => {
      mockRequest = {
        body: {
          username: "testuser",
          password: "password123",
        },
      };

      await authController.register(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Username, email, and password are required"],
      });
    });

    it("should handle missing password", async () => {
      mockRequest = {
        body: {
          username: "testuser",
          email: "test@example.com",
        },
      };

      await authController.register(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Username, email, and password are required"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      (AuthService.registerUser as jest.Mock).mockRejectedValue(error);

      await authController.register(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Internal server error"],
      });
    });
  });

  describe("login", () => {
    beforeEach(() => {
      mockRequest = {
        body: {
          email: "test@example.com",
          password: "password123",
        },
      };
    });

    it("should login user successfully", async () => {
      const mockResult = {
        message: "Login successful",
        token: "jwt-token-here",
      };

      (AuthService.loginUser as jest.Mock).mockResolvedValue(mockResult);

      await authController.login(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockResult,
        message: "Login successful",
        errors: [],
      });
    });

    it("should handle missing email", async () => {
      mockRequest = {
        body: {
          password: "password123",
        },
      };

      await authController.login(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Email and password are required"],
      });
    });

    it("should handle missing password", async () => {
      mockRequest = {
        body: {
          email: "test@example.com",
        },
      };

      await authController.login(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Email and password are required"],
      });
    });

    it("should handle service errors", async () => {
      const error = new Error("Service error");
      (AuthService.loginUser as jest.Mock).mockRejectedValue(error);

      await authController.login(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "",
        errors: ["Internal server error"],
      });
    });
  });
});
