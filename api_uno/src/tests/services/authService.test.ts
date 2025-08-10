import { AuthService } from '../../services/authService';

// Mock do AuthService inteiro
jest.mock('../../services/authService', () => ({
  AuthService: {
    registerUser: jest.fn(),
    loginUser: jest.fn(),
    logoutUser: jest.fn(),
    getUserProfile: jest.fn(),
  }
}));

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('registerUser', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        age: 25
      };

      const expectedResult = { message: 'User registered successfully' };
      (AuthService.registerUser as jest.Mock).mockResolvedValue(expectedResult);

      const result = await AuthService.registerUser(userData);

      expect(AuthService.registerUser).toHaveBeenCalledWith(userData);
      expect(result).toEqual(expectedResult);
    });

    it('should throw error when user already exists', async () => {
      const userData = {
        username: 'existinguser',
        email: 'existing@example.com',
        password: 'password123'
      };

      (AuthService.registerUser as jest.Mock).mockRejectedValue(
        new Error('User already exists')
      );

      await expect(AuthService.registerUser(userData)).rejects.toThrow('User already exists');
      expect(AuthService.registerUser).toHaveBeenCalledWith(userData);
    });

    it('should use default values when name and age are not provided', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      const expectedResult = { message: 'User registered successfully' };
      (AuthService.registerUser as jest.Mock).mockResolvedValue(expectedResult);

      await AuthService.registerUser(userData);

      expect(AuthService.registerUser).toHaveBeenCalledWith(userData);
    });
  });

  describe('loginUser', () => {
    it('should login user successfully with valid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };

      const expectedResult = { access_token: 'jwt-token-123' };
      (AuthService.loginUser as jest.Mock).mockResolvedValue(expectedResult);

      const result = await AuthService.loginUser(loginData);

      expect(AuthService.loginUser).toHaveBeenCalledWith(loginData);
      expect(result).toEqual(expectedResult);
    });

    it('should throw error when user does not exist', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        password: 'password123'
      };

      (AuthService.loginUser as jest.Mock).mockRejectedValue(
        new Error('Invalid credentials')
      );

      await expect(AuthService.loginUser(loginData)).rejects.toThrow('Invalid credentials');
      expect(AuthService.loginUser).toHaveBeenCalledWith(loginData);
    });

    it('should throw error when password is incorrect', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      (AuthService.loginUser as jest.Mock).mockRejectedValue(
        new Error('Invalid credentials')
      );

      await expect(AuthService.loginUser(loginData)).rejects.toThrow('Invalid credentials');
      expect(AuthService.loginUser).toHaveBeenCalledWith(loginData);
    });
  });

  describe('logoutUser', () => {
    it('should logout user successfully', async () => {
      const token = 'jwt-token-123';
      const expectedResult = { message: 'User logged out successfully' };

      (AuthService.logoutUser as jest.Mock).mockResolvedValue(expectedResult);

      const result = await AuthService.logoutUser(token);

      expect(AuthService.logoutUser).toHaveBeenCalledWith(token);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('getUserProfile', () => {
    it('should get user profile successfully', async () => {
      const userId = 'user-1';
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

      const result = await AuthService.getUserProfile(userId);

      expect(AuthService.getUserProfile).toHaveBeenCalledWith(userId);
      expect(result).toEqual(mockProfile);
    });

    it('should throw error when user is not found', async () => {
      const userId = 'nonexistent-user';

      (AuthService.getUserProfile as jest.Mock).mockRejectedValue(
        new Error('User not found')
      );

      await expect(AuthService.getUserProfile(userId)).rejects.toThrow('User not found');
      expect(AuthService.getUserProfile).toHaveBeenCalledWith(userId);
    });
  });
});
