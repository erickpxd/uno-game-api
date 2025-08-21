import { Request, Response } from 'express';
import { AuthController } from '../../controllers/authController';
import { AuthService } from '../../services/authService';
import { AuthenticatedRequest } from '../../middleware/authMiddleware';

jest.mock('../../services/authService');

describe('AuthController', () => {
  let authController: AuthController;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockAuthenticatedRequest: Partial<AuthenticatedRequest>;

  beforeEach(() => {
    authController = new AuthController();
    mockRequest = {
      body: {}
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    mockAuthenticatedRequest = {
      body: {},
      headers: {},
      user: {
        userId: 'user-1',
        username: 'testuser'
      }
    };
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register user successfully with valid data', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      mockRequest.body = userData;

      (AuthService.registerUser as jest.Mock).mockResolvedValue({
        message: 'User registered successfully'
      });

      await authController.register(mockRequest as Request, mockResponse as Response);

      expect(AuthService.registerUser).toHaveBeenCalledWith(userData);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User registered successfully'
      });
    });

    it('should return 400 when required fields are missing', async () => {
      mockRequest.body = {
        username: 'testuser'
        // email and password missing
      };

      await authController.register(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Username, email, and password are required'
      });
      expect(AuthService.registerUser).not.toHaveBeenCalled();
    });

    it('should return 409 when user already exists', async () => {
      const userData = {
        username: 'existinguser',
        email: 'existing@example.com',
        password: 'password123'
      };

      mockRequest.body = userData;

      (AuthService.registerUser as jest.Mock).mockRejectedValue(
        new Error('User already exists')
      );

      await authController.register(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(409);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'User already exists'
      });
    });

    it('should return 500 for other errors', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      mockRequest.body = userData;

      (AuthService.registerUser as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await authController.register(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Internal server error'
      });
    });
  });

  describe('login', () => {
    it('should login user successfully with valid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };

      mockRequest.body = loginData;

      (AuthService.loginUser as jest.Mock).mockResolvedValue({
        access_token: 'jwt-token-123'
      });

      await authController.login(mockRequest as Request, mockResponse as Response);

      expect(AuthService.loginUser).toHaveBeenCalledWith(loginData);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        access_token: 'jwt-token-123'
      });
    });

    it('should return 400 when email or password is missing', async () => {
      mockRequest.body = {
        email: 'test@example.com'
        // password missing
      };

      await authController.login(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Email and password are required'
      });
      expect(AuthService.loginUser).not.toHaveBeenCalled();
    });

    it('should return 401 when credentials are invalid', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      mockRequest.body = loginData;

      (AuthService.loginUser as jest.Mock).mockRejectedValue(
        new Error('Invalid credentials')
      );

      await authController.login(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Invalid credentials'
      });
    });

    it('should return 500 for other errors', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };

      mockRequest.body = loginData;

      (AuthService.loginUser as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await authController.login(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Internal server error'
      });
    });
  });

  describe('logout', () => {
    it('should logout user successfully with valid token', async () => {
      const token = 'jwt-token-123';
      mockAuthenticatedRequest.headers = {
        authorization: `Bearer ${token}`
      };

      (AuthService.logoutUser as jest.Mock).mockResolvedValue({
        message: 'User logged out successfully'
      });

      await authController.logout(
        mockAuthenticatedRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(AuthService.logoutUser).toHaveBeenCalledWith(token);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User logged out successfully'
      });
    });

    it('should return 401 when authorization header is missing', async () => {
      mockAuthenticatedRequest.headers = {};

      await authController.logout(
        mockAuthenticatedRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Access token is required'
      });
      expect(AuthService.logoutUser).not.toHaveBeenCalled();
    });

    it('should return 401 when token format is invalid', async () => {
      mockAuthenticatedRequest.headers = {
        authorization: 'InvalidFormat'
      };

      await authController.logout(
        mockAuthenticatedRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Access token is required'
      });
      expect(AuthService.logoutUser).not.toHaveBeenCalled();
    });

    it('should return 401 when authorization header is empty string', async () => {
      mockAuthenticatedRequest.headers = {
        authorization: ''
      };

      await authController.logout(
        mockAuthenticatedRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Access token is required'
      });
      expect(AuthService.logoutUser).not.toHaveBeenCalled();
    });

    it('should return 500 for other errors', async () => {
      const token = 'jwt-token-123';
      mockAuthenticatedRequest.headers = {
        authorization: `Bearer ${token}`
      };

      (AuthService.logoutUser as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await authController.logout(
        mockAuthenticatedRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Internal server error'
      });
    });
  });

  describe('getProfile', () => {
    it('should get user profile successfully', async () => {
      const mockProfile = {
        id: 'user-1',
        username: 'testuser',
        email: 'test@example.com',
        name: 'Test User',
        age: 25,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      (AuthService.getUserProfile as jest.Mock).mockResolvedValue(mockProfile);

      await authController.getProfile(
        mockAuthenticatedRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(AuthService.getUserProfile).toHaveBeenCalledWith('user-1');
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(mockProfile);
    });

    it('should return 401 when user is not authenticated', async () => {
      mockAuthenticatedRequest.user = undefined;

      await authController.getProfile(
        mockAuthenticatedRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'User not authenticated'
      });
      expect(AuthService.getUserProfile).not.toHaveBeenCalled();
    });

    it('should return 404 when user is not found', async () => {
      (AuthService.getUserProfile as jest.Mock).mockRejectedValue(
        new Error('User not found')
      );

      await authController.getProfile(
        mockAuthenticatedRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'User not found'
      });
    });

    it('should return 500 for other errors', async () => {
      (AuthService.getUserProfile as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await authController.getProfile(
        mockAuthenticatedRequest as AuthenticatedRequest,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Internal server error'
      });
    });
  });
});
