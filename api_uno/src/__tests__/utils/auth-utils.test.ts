import { AuthUtils, TokenBlacklist } from '../../utils/auth';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

// Mock do jwt
jest.mock('jsonwebtoken');
const mockJwt = jwt as jest.Mocked<typeof jwt>;

// Mock do bcrypt
jest.mock('bcrypt');
const mockBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe('AuthUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('hashPassword', () => {
    it('deve fazer hash da senha corretamente', async () => {
      const password = 'minhasenha123';
      const hashedPassword = 'hashedpassword123';
      
      (mockBcrypt.hash as jest.MockedFunction<any>).mockResolvedValue(hashedPassword);

      const result = await AuthUtils.hashPassword(password);

      expect(mockBcrypt.hash).toHaveBeenCalledWith(password, 10);
      expect(result).toBe(hashedPassword);
    });

    it('deve propagar erro se hash falhar', async () => {
      const password = 'minhasenha123';
      const error = new Error('Bcrypt error');
      
      (mockBcrypt.hash as jest.MockedFunction<any>).mockRejectedValue(error);

      await expect(AuthUtils.hashPassword(password)).rejects.toThrow('Bcrypt error');
    });
  });

  describe('comparePassword', () => {
    it('deve comparar senhas corretamente quando são iguais', async () => {
      const password = 'minhasenha123';
      const hashedPassword = 'hashedpassword123';
      
      (mockBcrypt.compare as jest.MockedFunction<any>).mockResolvedValue(true);

      const result = await AuthUtils.comparePassword(password, hashedPassword);

      expect(mockBcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
      expect(result).toBe(true);
    });

    it('deve retornar false quando senhas são diferentes', async () => {
      const password = 'minhasenha123';
      const hashedPassword = 'hashedpassword123';
      
      (mockBcrypt.compare as jest.MockedFunction<any>).mockResolvedValue(false);

      const result = await AuthUtils.comparePassword(password, hashedPassword);

      expect(mockBcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
      expect(result).toBe(false);
    });

    it('deve propagar erro se comparação falhar', async () => {
      const password = 'minhasenha123';
      const hashedPassword = 'hashedpassword123';
      const error = new Error('Bcrypt compare error');
      
      (mockBcrypt.compare as jest.MockedFunction<any>).mockRejectedValue(error);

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
      const payload = { userId: '123', username: 'testuser' };
      
      mockJwt.verify.mockReturnValue(payload as never);

      const result = AuthUtils.verifyToken(token);

      expect(mockJwt.verify).toHaveBeenCalledWith(
        token,
        process.env.JWT_SECRET || 'your-secret-key'
      );
      expect(result).toEqual(payload);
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

describe('TokenBlacklist', () => {
  beforeEach(() => {
    // Limpar blacklist antes de cada teste
    (TokenBlacklist as any).blacklistedTokens.clear();
  });

  describe('addToken', () => {
    it('deve adicionar token à blacklist', () => {
      const token = 'test.token.123';

      TokenBlacklist.addToken(token);

      expect(TokenBlacklist.isTokenBlacklisted(token)).toBe(true);
    });

    it('deve permitir adicionar múltiplos tokens', () => {
      const token1 = 'test.token.1';
      const token2 = 'test.token.2';

      TokenBlacklist.addToken(token1);
      TokenBlacklist.addToken(token2);

      expect(TokenBlacklist.isTokenBlacklisted(token1)).toBe(true);
      expect(TokenBlacklist.isTokenBlacklisted(token2)).toBe(true);
    });
  });

  describe('isTokenBlacklisted', () => {
    it('deve retornar true para token na blacklist', () => {
      const token = 'blacklisted.token.123';
      TokenBlacklist.addToken(token);

      const result = TokenBlacklist.isTokenBlacklisted(token);

      expect(result).toBe(true);
    });

    it('deve retornar false para token não na blacklist', () => {
      const token = 'valid.token.123';

      const result = TokenBlacklist.isTokenBlacklisted(token);

      expect(result).toBe(false);
    });

    it('deve retornar false para string vazia', () => {
      const result = TokenBlacklist.isTokenBlacklisted('');

      expect(result).toBe(false);
    });
  });
}); 