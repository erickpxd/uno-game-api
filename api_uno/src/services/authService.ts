import { PrismaClient } from '@prisma/client';
import { AuthUtils, TokenBlacklist } from '../utils/auth';

const prisma = new PrismaClient();

export interface RegisterUserData {
  username: string;
  email: string;
  password: string;
  name?: string;
  age?: number;
}

export interface LoginData {
  username: string;
  password: string;
}

export class AuthService {
  static async registerUser(userData: RegisterUserData) {
    const { username, email, password, name = username, age = 18 } = userData;

    // Check if user already exists by username or email
    const existingUser = await prisma.player.findFirst({
      where: {
        OR: [
          { username },
          { email }
        ]
      }
    });

    if (existingUser) {
      throw new Error('User already exists');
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
        age
      }
    });

    return { message: 'User registered successfully' };
  }

  static async loginUser(loginData: LoginData) {
    const { username, password } = loginData;

    // Find user by username
    const user = await prisma.player.findUnique({
      where: { username }
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await AuthUtils.comparePassword(password, user.password);
    
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Generate JWT token
    const token = AuthUtils.generateToken({
      userId: user.id,
      username: user.username
    });

    return { access_token: token };
  }

  static async logoutUser(token: string) {
    // Add token to blacklist
    TokenBlacklist.addToken(token);
    return { message: 'User logged out successfully' };
  }

  static async getUserProfile(userId: string) {
    const user = await prisma.player.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        age: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }
}
