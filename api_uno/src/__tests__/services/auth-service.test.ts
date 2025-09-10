import { AuthService } from "../../services/authService";
import { AuthUtils, TokenBlacklist } from "../../utils/auth";

// Mock do database client
jest.mock("../../database/client", () => ({
  prisma: {
    player: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

jest.mock("../../utils/auth");

// Import the mocked prisma
import { prisma } from "../../database/client";
const mockPrisma = prisma as any;

const mockAuthUtils = AuthUtils as jest.Mocked<typeof AuthUtils>;
const mockTokenBlacklist = TokenBlacklist as jest.Mocked<typeof TokenBlacklist>;

describe("AuthService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("registerUser", () => {
    it("deve registrar um usuário com sucesso", async () => {
      const userData = {
        username: "testuser",
        email: "test@email.com",
        password: "password123",
      };

      const hashedPassword = "hashedpassword123";
      const newUser = {
        id: "1",
        ...userData,
        password: hashedPassword,
        age: 18,
      };

      mockPrisma.player.findFirst.mockResolvedValue(null);
      mockAuthUtils.hashPassword.mockResolvedValue(hashedPassword);
      mockPrisma.player.create.mockResolvedValue(newUser);

      const result = await AuthService.registerUser(userData);

      expect(mockPrisma.player.findFirst).toHaveBeenCalledWith({
        where: {
          OR: [{ username: "testuser" }, { email: "test@email.com" }],
        },
      });
      expect(mockAuthUtils.hashPassword).toHaveBeenCalledWith("password123");
      expect(mockPrisma.player.create).toHaveBeenCalledWith({
        data: {
          username: "testuser",
          email: "test@email.com",
          password: hashedPassword,
          name: "testuser",
          age: 18,
        },
      });
      expect(result).toEqual({ message: "User registered successfully" });
    });

    it("deve registrar usuário com nome e idade customizados", async () => {
      const userData = {
        username: "testuser",
        email: "test@email.com",
        password: "password123",
        name: "Test User",
        age: 25,
      };

      const hashedPassword = "hashedpassword123";

      mockPrisma.player.findFirst.mockResolvedValue(null);
      mockAuthUtils.hashPassword.mockResolvedValue(hashedPassword);
      mockPrisma.player.create.mockResolvedValue({ id: "1", ...userData });

      await AuthService.registerUser(userData);

      expect(mockPrisma.player.create).toHaveBeenCalledWith({
        data: {
          username: "testuser",
          email: "test@email.com",
          password: hashedPassword,
          name: "Test User",
          age: 25,
        },
      });
    });

    it("deve falhar se usuário já existir", async () => {
      const userData = {
        username: "testuser",
        email: "test@email.com",
        password: "password123",
      };

      const existingUser = { id: "1", username: "testuser" };
      mockPrisma.player.findFirst.mockResolvedValue(existingUser);

      await expect(AuthService.registerUser(userData)).rejects.toThrow(
        "User already exists"
      );

      expect(mockPrisma.player.findFirst).toHaveBeenCalledWith({
        where: {
          OR: [{ username: "testuser" }, { email: "test@email.com" }],
        },
      });
      expect(mockAuthUtils.hashPassword).not.toHaveBeenCalled();
      expect(mockPrisma.player.create).not.toHaveBeenCalled();
    });
  });

  describe("loginUser", () => {
    it("deve fazer login com sucesso", async () => {
      const loginData = {
        email: "test@email.com",
        password: "password123",
      };

      const user = {
        id: "1",
        username: "testuser",
        email: "test@email.com",
        password: "hashedpassword123",
      };

      const token = "jwt.token.123";

      mockPrisma.player.findUnique.mockResolvedValue(user);
      mockAuthUtils.comparePassword.mockResolvedValue(true);
      mockAuthUtils.generateToken.mockReturnValue(token);

      const result = await AuthService.loginUser(loginData);

      expect(mockPrisma.player.findUnique).toHaveBeenCalledWith({
        where: { email: "test@email.com" },
      });
      expect(mockAuthUtils.comparePassword).toHaveBeenCalledWith(
        "password123",
        "hashedpassword123"
      );
      expect(mockAuthUtils.generateToken).toHaveBeenCalledWith({
        userId: "1",
        username: "testuser",
      });
      expect(result).toEqual({
        access_token: token,
        token_type: "Bearer",
      });
    });

    it("deve falhar se usuário não existir", async () => {
      const loginData = {
        email: "test@email.com",
        password: "password123",
      };

      mockPrisma.player.findUnique.mockResolvedValue(null);

      await expect(AuthService.loginUser(loginData)).rejects.toThrow(
        "Invalid credentials"
      );

      expect(mockPrisma.player.findUnique).toHaveBeenCalledWith({
        where: { email: "test@email.com" },
      });
      expect(mockAuthUtils.comparePassword).not.toHaveBeenCalled();
      expect(mockAuthUtils.generateToken).not.toHaveBeenCalled();
    });

    it("deve falhar se senha estiver incorreta", async () => {
      const loginData = {
        email: "test@email.com",
        password: "wrongpassword",
      };

      const user = {
        id: "1",
        username: "testuser",
        email: "test@email.com",
        password: "hashedpassword123",
      };

      mockPrisma.player.findUnique.mockResolvedValue(user);
      mockAuthUtils.comparePassword.mockResolvedValue(false);

      await expect(AuthService.loginUser(loginData)).rejects.toThrow(
        "Invalid credentials"
      );

      expect(mockAuthUtils.comparePassword).toHaveBeenCalledWith(
        "wrongpassword",
        "hashedpassword123"
      );
      expect(mockAuthUtils.generateToken).not.toHaveBeenCalled();
    });
  });

  describe("logoutUser", () => {
    it("deve fazer logout com sucesso", async () => {
      const token = "jwt.token.123";

      const result = await AuthService.logoutUser(token);

      expect(mockTokenBlacklist.addToken).toHaveBeenCalledWith(token);
      expect(result).toEqual({ message: "User logged out successfully" });
    });
  });

  describe("getUserProfile", () => {
    it("deve retornar perfil do usuário", async () => {
      const userId = "1";
      const user = {
        id: "1",
        username: "testuser",
        email: "test@email.com",
        name: "Test User",
        age: 25,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.player.findUnique.mockResolvedValue(user);

      const result = await AuthService.getUserProfile(userId);

      expect(mockPrisma.player.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
          age: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      expect(result).toEqual(user);
    });

    it("deve falhar se usuário não existir", async () => {
      const userId = "999";

      mockPrisma.player.findUnique.mockResolvedValue(null);

      await expect(AuthService.getUserProfile(userId)).rejects.toThrow(
        "User not found"
      );

      expect(mockPrisma.player.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
          age: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    });
  });
});
