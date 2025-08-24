import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

export class TokenBlacklist {
  private static blacklistedTokens: Set<string> = new Set();

  static addToken(token: string): void {
    if (token) {
      this.blacklistedTokens.add(token);
    }
  }

  static isTokenBlacklisted(token: string): boolean {
    if (!token) return false;
    return this.blacklistedTokens.has(token);
  }
}

export class AuthUtils {
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  static generateToken(payload: object): string {
    return jwt.sign(payload, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '24h' });
  }

  static verifyToken(token: string): any {
    return jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
  }
}
