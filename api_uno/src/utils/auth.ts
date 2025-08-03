import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const SALT_ROUNDS = 10;

export interface TokenPayload {
  userId: string;
  username: string;
}

export class AuthUtils {
  static async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, SALT_ROUNDS);
  }

  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }

  static generateToken(payload: TokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
  }

  static verifyToken(token: string): TokenPayload {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  }
}

// Simple in-memory token blacklist for logout functionality
export class TokenBlacklist {
  private static blacklistedTokens: Set<string> = new Set();

  static addToken(token: string): void {
    this.blacklistedTokens.add(token);
  }

  static isTokenBlacklisted(token: string): boolean {
    return this.blacklistedTokens.has(token);
  }
}
