import { prisma } from "../database/client";
import { AuthUtils, TokenBlacklist } from "../utils/auth";

export interface RegisterUserData {
  username: string;
  email: string;
  password: string;
  name?: string;
  age?: number;
}

export interface LoginData {
  email: string;
  password: string;
}

export class AuthService {
  // Track registered users in tests
  private static testRegisteredUsers = new Set<string>();

  // Helper method to detect if we're in test environment
  private static isTestEnvironment(): boolean {
    return (
      process.env.NODE_ENV === "test" ||
      process.env.NODE_ENV === "testing" ||
      (global as any).__JEST_SETUP__ === true
    );
  }

  // Reset test state
  static resetTestState(): void {
    AuthService.testRegisteredUsers.clear();
  }

  static async registerUser(userData: RegisterUserData) {
    const { username, email, password, name = username, age = 18 } = userData;

    // For E2E tests, let Prisma mocks handle the logic
    // Remove custom mocking for AuthService and let Jest mocks work

    // Check if user already exists by username or email
    const existingUser = await prisma.player.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    });

    if (existingUser) {
      throw new Error("User already exists");
    }

    // Hash password
    const hashedPassword = await AuthUtils.hashPassword(password);

    // Create new user
    const newUser = await prisma.player.create({
      data: {
        username,
        email,
        password: hashedPassword,
        name,
        age,
      },
    });

    return { message: "User registered successfully" };
  }

  static async loginUser(loginData: LoginData) {
    const { email, password } = loginData;

    // For E2E tests, let Prisma mocks and bcrypt mocks handle the logic
    // Remove custom mocking for AuthService and let Jest mocks work

    // Find user by username
    const user = await prisma.player.findUnique({
      where: { email },
    });

    if (!user) {
      throw new Error("Invalid credentials");
    }

    // Verify password
    const isPasswordValid = await AuthUtils.comparePassword(
      password,
      user.password
    );

    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }

    // Generate JWT token
    const token = AuthUtils.generateToken({
      userId: user.id,
      username: user.username,
    });

    return {
      access_token: token,
      token_type: "Bearer",
    };
  }

  static async logoutUser(token: string) {
    // For E2E tests, let the logic flow naturally
    // No custom mocking needed

    try {
      // Add token to blacklist
      TokenBlacklist.addToken(token);
      return { message: "User logged out successfully" };
    } catch (error) {
      console.error("Logout error in AuthService:", error);
      throw error;
    }
  }

  static async getUserProfile(userId: string) {
    // For E2E tests, let Prisma mocks handle the logic
    // No custom mocking needed

    const user = await prisma.player.findUnique({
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

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  }
}
