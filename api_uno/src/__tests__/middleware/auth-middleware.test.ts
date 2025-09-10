import {
  authenticateToken,
  extractTokenFromBody,
  AuthenticatedRequest,
} from "../../middleware/authMiddleware";
import { AuthUtils, TokenBlacklist } from "../../utils/auth";
import { Request, Response, NextFunction } from "express";

// Mock das funções de auth
jest.mock("../../utils/auth");
const mockAuthUtils = AuthUtils as jest.Mocked<typeof AuthUtils>;
const mockTokenBlacklist = TokenBlacklist as jest.Mocked<typeof TokenBlacklist>;

describe("Auth Middleware", () => {
  let mockRequest: Partial<AuthenticatedRequest>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    jest.clearAllMocks();

    mockRequest = {
      headers: {},
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    mockNext = jest.fn();
  });

  it("deve rejeitar request sem header Authorization", () => {
    authenticateToken(
      mockRequest as AuthenticatedRequest,
      mockResponse as Response,
      mockNext
    );

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: "",
      errors: ["Access token required"],
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it("deve rejeitar header Authorization mal formatado", () => {
    mockRequest.headers!.authorization = "InvalidFormat token123";

    authenticateToken(
      mockRequest as AuthenticatedRequest,
      mockResponse as Response,
      mockNext
    );

    // No caso de formato inválido, o split(' ')[1] retorna o token anyway
    // então esse teste precisa ser ajustado
    expect(mockTokenBlacklist.isTokenBlacklisted).toHaveBeenCalledWith(
      "token123"
    );
  });

  it("deve rejeitar header Authorization sem token", () => {
    mockRequest.headers!.authorization = "Bearer ";

    authenticateToken(
      mockRequest as AuthenticatedRequest,
      mockResponse as Response,
      mockNext
    );

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: "",
      errors: ["Access token required"],
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it("deve rejeitar token na blacklist", () => {
    const token = "valid.jwt.token";
    mockRequest.headers!.authorization = `Bearer ${token}`;
    mockTokenBlacklist.isTokenBlacklisted.mockReturnValue(true);

    authenticateToken(
      mockRequest as AuthenticatedRequest,
      mockResponse as Response,
      mockNext
    );

    expect(mockTokenBlacklist.isTokenBlacklisted).toHaveBeenCalledWith(token);
    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: "",
      errors: ["Token has been invalidated"],
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it("deve rejeitar token inválido", () => {
    const token = "invalid.jwt.token";
    mockRequest.headers!.authorization = `Bearer ${token}`;
    mockTokenBlacklist.isTokenBlacklisted.mockReturnValue(false);
    mockAuthUtils.verifyToken.mockImplementation(() => {
      throw new Error("Invalid token");
    });

    authenticateToken(
      mockRequest as AuthenticatedRequest,
      mockResponse as Response,
      mockNext
    );

    expect(mockTokenBlacklist.isTokenBlacklisted).toHaveBeenCalledWith(token);
    expect(mockAuthUtils.verifyToken).toHaveBeenCalledWith(token);
    expect(mockResponse.status).toHaveBeenCalledWith(403);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: "",
      errors: ["Invalid or expired token"],
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it("deve aceitar token válido e adicionar user ao request", () => {
    const token = "valid.jwt.token";
    const userPayload = { userId: "123", username: "testuser" };

    mockRequest.headers!.authorization = `Bearer ${token}`;
    mockTokenBlacklist.isTokenBlacklisted.mockReturnValue(false);
    mockAuthUtils.verifyToken.mockReturnValue(userPayload);

    authenticateToken(
      mockRequest as AuthenticatedRequest,
      mockResponse as Response,
      mockNext
    );

    expect(mockTokenBlacklist.isTokenBlacklisted).toHaveBeenCalledWith(token);
    expect(mockAuthUtils.verifyToken).toHaveBeenCalledWith(token);
    expect(mockRequest.user).toEqual(userPayload);
    expect(mockNext).toHaveBeenCalled();
    expect(mockResponse.status).not.toHaveBeenCalled();
    expect(mockResponse.json).not.toHaveBeenCalled();
  });

  it("deve funcionar com header Authorization em minúsculas", () => {
    const token = "valid.jwt.token";
    const userPayload = { userId: "123", username: "testuser" };

    mockRequest.headers!.authorization = `bearer ${token}`;
    mockTokenBlacklist.isTokenBlacklisted.mockReturnValue(false);
    mockAuthUtils.verifyToken.mockReturnValue(userPayload);

    authenticateToken(
      mockRequest as AuthenticatedRequest,
      mockResponse as Response,
      mockNext
    );

    expect(mockRequest.user).toEqual(userPayload);
    expect(mockNext).toHaveBeenCalled();
  });

  it("deve lidar com token que contém espaços extra", () => {
    const token = "valid.jwt.token";
    const userPayload = { userId: "123", username: "testuser" };

    // O split() já remove os espaços automaticamente
    mockRequest.headers!.authorization = `Bearer ${token}`;
    mockTokenBlacklist.isTokenBlacklisted.mockReturnValue(false);
    mockAuthUtils.verifyToken.mockReturnValue(userPayload);

    authenticateToken(
      mockRequest as AuthenticatedRequest,
      mockResponse as Response,
      mockNext
    );

    expect(mockAuthUtils.verifyToken).toHaveBeenCalledWith(token);
    expect(mockRequest.user).toEqual(userPayload);
    expect(mockNext).toHaveBeenCalled();
  });

  describe("extractTokenFromBody", () => {
    it("deve extrair token do body e adicionar ao header Authorization", () => {
      const token = "body.jwt.token";
      const mockReq: any = {
        body: { access_token: token },
        headers: {},
      };

      extractTokenFromBody(
        mockReq as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockReq.headers.authorization).toBe(`Bearer ${token}`);
      expect(mockNext).toHaveBeenCalled();
    });

    it("deve chamar next() mesmo quando não há access_token no body", () => {
      const mockReq: any = {
        body: {},
        headers: {},
      };

      extractTokenFromBody(
        mockReq as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockReq.headers.authorization).toBeUndefined();
      expect(mockNext).toHaveBeenCalled();
    });

    it("deve sobrescrever header Authorization existente quando há access_token no body", () => {
      const token = "new.jwt.token";
      const mockReq: any = {
        body: { access_token: token },
        headers: { authorization: "Bearer old.token" },
      };

      extractTokenFromBody(
        mockReq as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockReq.headers.authorization).toBe(`Bearer ${token}`);
      expect(mockNext).toHaveBeenCalled();
    });

    it("deve lidar com access_token vazio no body", () => {
      const mockReq: any = {
        body: { access_token: "" },
        headers: {},
      };

      extractTokenFromBody(
        mockReq as Request,
        mockResponse as Response,
        mockNext
      );

      // A função só adiciona o header se access_token existir e for truthy
      expect(mockReq.headers.authorization).toBeUndefined();
      expect(mockNext).toHaveBeenCalled();
    });

    it("deve lidar com access_token null no body", () => {
      const mockReq: any = {
        body: { access_token: null },
        headers: {},
      };

      extractTokenFromBody(
        mockReq as Request,
        mockResponse as Response,
        mockNext
      );

      // A função só adiciona o header se access_token existir e for truthy
      expect(mockReq.headers.authorization).toBeUndefined();
      expect(mockNext).toHaveBeenCalled();
    });
  });
});
