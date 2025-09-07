import { TokenBlacklist, AuthUtils } from '../../utils/auth';

// Mock bcrypt and jsonwebtoken
jest.mock('bcrypt');
jest.mock('jsonwebtoken');

import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

const mockBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;
const mockJwt = jwt as jest.Mocked<typeof jwt>;

describe('TokenBlacklist', () => {
  beforeEach(() => {
    // Clear the blacklist before each test
    (TokenBlacklist as any).blacklistedTokens = new Set();
  });

  describe('addToken', () => {
    it('deve adicionar token à blacklist', () => {
      const token = 'test.jwt.token';
      TokenBlacklist.addToken(token);
      expect(TokenBlacklist.isTokenBlacklisted(token)).toBe(true);
    });

    it('deve permitir adicionar múltiplos tokens', () => {
      const token1 = 'test1.jwt.token';
      const token2 = 'test2.jwt.token';
      TokenBlacklist.addToken(token1);
      TokenBlacklist.addToken(token2);
      expect(TokenBlacklist.isTokenBlacklisted(token1)).toBe(true);
      expect(TokenBlacklist.isTokenBlacklisted(token2)).toBe(true);
    });
  });

  describe('isTokenBlacklisted', () => {
    it('deve retornar true para token na blacklist', () => {
      const token = 'blacklisted.jwt.token';
      TokenBlacklist.addToken(token);
      const result = TokenBlacklist.isTokenBlacklisted(token);
      expect(result).toBe(true);
    });

    it('deve retornar false para token não na blacklist', () => {
      const token = 'not.blacklisted.token';
      const result = TokenBlacklist.isTokenBlacklisted(token);
      expect(result).toBe(false);
    });

    it('deve retornar false para string vazia', () => {
      const result = TokenBlacklist.isTokenBlacklisted('');
      expect(result).toBe(false);
    });
  });
});

describe('AuthUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('hashPassword', () => {
    it('deve fazer hash da senha corretamente', async () => {
      const password = 'minhasenha123';
      const hashedPassword = 'hashedpassword123';
      mockBcrypt.hash.mockResolvedValue(hashedPassword as never);

      const result = await AuthUtils.hashPassword(password);

      expect(mockBcrypt.hash).toHaveBeenCalledWith(password, 10);
      expect(result).toBe(hashedPassword);
    });

    it('deve propagar erro se hash falhar', async () => {
      const password = 'minhasenha123';
      const error = new Error('Bcrypt error');
      (mockBcrypt.hash as jest.Mock).mockRejectedValue(error);

      await expect(AuthUtils.hashPassword(password)).rejects.toThrow('Bcrypt error');
    });
  });

  describe('comparePassword', () => {
    it('deve comparar senhas corretamente quando são iguais', async () => {
      const password = 'minhasenha123';
      const hashedPassword = 'hashedpassword123';
      mockBcrypt.compare.mockResolvedValue(true as never);

      const result = await AuthUtils.comparePassword(password, hashedPassword);

      expect(mockBcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
      expect(result).toBe(true);
    });

    it('deve retornar false quando senhas são diferentes', async () => {
      const password = 'minhasenha123';
      const hashedPassword = 'hashedpassword123';
      mockBcrypt.compare.mockResolvedValue(false as never);

      const result = await AuthUtils.comparePassword(password, hashedPassword);

      expect(mockBcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
      expect(result).toBe(false);
    });

    it('deve propagar erro se comparação falhar', async () => {
      const password = 'minhasenha123';
      const hashedPassword = 'hashedpassword123';
      const error = new Error('Bcrypt compare error');
      (mockBcrypt.compare as jest.Mock).mockRejectedValue(error);

      await expect(AuthUtils.comparePassword(password, hashedPassword)).rejects.toThrow('Bcrypt compare error');
    });
  });

  describe('generateToken', () => {
    it('deve gerar token JWT corretamente', () => {
      const payload = { userId: '123', username: 'testuser' };
      const token = 'generated.jwt.token';
      mockJwt.sign.mockReturnValue(token as never);

      const result = AuthUtils.generateToken(payload);

      expect(mockJwt.sign).toHaveBeenCalledWith(
        payload,
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '24h' }
      );
      expect(result).toBe(token);
    });
  });

  describe('verifyToken', () => {
    it('deve verificar token JWT corretamente', () => {
      const token = 'valid.jwt.token';
      const decoded = { userId: '123', username: 'testuser' };
      mockJwt.verify.mockReturnValue(decoded as never);

      const result = AuthUtils.verifyToken(token);

      expect(mockJwt.verify).toHaveBeenCalledWith(
        token,
        process.env.JWT_SECRET || 'your-secret-key'
      );
      expect(result).toEqual(decoded);
    });

    it('deve propagar erro se token for inválido', () => {
      const token = 'invalid.jwt.token';
      const error = new Error('Invalid token');
      mockJwt.verify.mockImplementation(() => {
        throw error;
      });

      expect(() => AuthUtils.verifyToken(token)).toThrow('Invalid token');
    });
  });
});