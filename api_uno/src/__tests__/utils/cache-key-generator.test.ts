import { CacheKeyGenerator } from "../../utils/cache-key-generator";
import { Request } from "express";
import * as crypto from "crypto";

describe("CacheKeyGenerator", () => {
  describe("generateKey()", () => {
    const createMockRequest = (
      method: string,
      path: string,
      query: any = {},
      body: any = {},
      authorization?: string,
      headers: any = {}
    ): Request => {
      const req = {
        method,
        path,
        query,
        body,
        headers: { ...headers },
        get: jest.fn(),
      } as unknown as Request;

      // Mock the get method for Authorization header
      (req.get as jest.Mock).mockImplementation((headerName: string) => {
        if (headerName === "Authorization") {
          return authorization;
        }
        return undefined;
      });

      if (authorization) {
        req.headers.authorization = authorization;
      }

      return req;
    };

    it("should generate consistent hash for same request", () => {
      const req1 = createMockRequest("GET", "/api/users", {}, {});
      const req2 = createMockRequest("GET", "/api/users", {}, {});

      const key1 = CacheKeyGenerator.generateKey(req1);
      const key2 = CacheKeyGenerator.generateKey(req2);

      expect(key1).toBe(key2);
      expect(key1).toHaveLength(32); // MD5 hash length
    });

    it("should generate different hashes for different methods", () => {
      const getReq = createMockRequest("GET", "/api/users");
      const postReq = createMockRequest("POST", "/api/users");

      const getKey = CacheKeyGenerator.generateKey(getReq);
      const postKey = CacheKeyGenerator.generateKey(postReq);

      expect(getKey).not.toBe(postKey);
    });

    it("should generate different hashes for different paths", () => {
      const req1 = createMockRequest("GET", "/api/users");
      const req2 = createMockRequest("GET", "/api/products");

      const key1 = CacheKeyGenerator.generateKey(req1);
      const key2 = CacheKeyGenerator.generateKey(req2);

      expect(key1).not.toBe(key2);
    });

    it("should generate different hashes for different query parameters", () => {
      const req1 = createMockRequest("GET", "/api/users", { page: 1 });
      const req2 = createMockRequest("GET", "/api/users", { page: 2 });

      const key1 = CacheKeyGenerator.generateKey(req1);
      const key2 = CacheKeyGenerator.generateKey(req2);

      expect(key1).not.toBe(key2);
    });

    it("should generate different hashes for different body content", () => {
      const req1 = createMockRequest(
        "POST",
        "/api/users",
        {},
        { name: "John" }
      );
      const req2 = createMockRequest(
        "POST",
        "/api/users",
        {},
        { name: "Jane" }
      );

      const key1 = CacheKeyGenerator.generateKey(req1);
      const key2 = CacheKeyGenerator.generateKey(req2);

      expect(key1).not.toBe(key2);
    });

    it("should include Authorization header from req.get method", () => {
      const withoutAuth = createMockRequest("GET", "/api/users");
      const withAuth = createMockRequest(
        "GET",
        "/api/users",
        {},
        {},
        "Bearer token123"
      );

      const keyWithoutAuth = CacheKeyGenerator.generateKey(withoutAuth);
      const keyWithAuth = CacheKeyGenerator.generateKey(withAuth);

      expect(keyWithoutAuth).not.toBe(keyWithAuth);
    });

    it("should strip 'Bearer ' prefix from authorization token", () => {
      const bearerToken = "Bearer abc123def456";
      const plainToken = "abc123def456";

      const reqWithBearer = createMockRequest(
        "GET",
        "/api/users",
        {},
        {},
        bearerToken
      );
      const reqWithPlainToken = createMockRequest(
        "GET",
        "/api/users",
        {},
        {},
        plainToken
      );

      // Should generate same keys since Bearer prefix is stripped
      const keyWithBearer = CacheKeyGenerator.generateKey(reqWithBearer);
      const keyWithPlainToken =
        CacheKeyGenerator.generateKey(reqWithPlainToken);

      expect(keyWithBearer).toBe(keyWithPlainToken);
      expect(keyWithBearer).toHaveLength(32);
    });

    it("should handle authorization from headers when req.get is not available", () => {
      const req = {
        method: "GET",
        path: "/api/users",
        query: {},
        body: {},
        headers: { authorization: "Bearer fallback-token" },
        get: undefined, // Simulate when req.get is not available
      } as unknown as Request;

      const key = CacheKeyGenerator.generateKey(req);

      expect(key).toHaveLength(32);
    });

    it("should handle requests without authorization", () => {
      const req = createMockRequest("GET", "/api/public");

      const key = CacheKeyGenerator.generateKey(req);

      expect(key).toHaveLength(32);
    });

    it("should handle complex query parameters", () => {
      const complexQuery = {
        page: 1,
        limit: 10,
        sort: "name",
        filters: { active: true, role: "admin" },
      };

      const req1 = createMockRequest("GET", "/api/users", complexQuery);
      const req2 = createMockRequest("GET", "/api/users", complexQuery);

      const key1 = CacheKeyGenerator.generateKey(req1);
      const key2 = CacheKeyGenerator.generateKey(req2);

      expect(key1).toBe(key2);
    });

    it("should handle complex body content", () => {
      const complexBody = {
        user: {
          name: "John Doe",
          email: "john@example.com",
          preferences: {
            theme: "dark",
            notifications: true,
          },
        },
        metadata: {
          source: "web",
          timestamp: 1234567890,
        },
      };

      const req1 = createMockRequest("POST", "/api/users", {}, complexBody);
      const req2 = createMockRequest("POST", "/api/users", {}, complexBody);

      const key1 = CacheKeyGenerator.generateKey(req1);
      const key2 = CacheKeyGenerator.generateKey(req2);

      expect(key1).toBe(key2);
    });

    it("should handle empty query and body", () => {
      const req = createMockRequest("GET", "/api/health", {}, {});

      const key = CacheKeyGenerator.generateKey(req);

      expect(key).toHaveLength(32);
    });

    it("should handle null and undefined values in query/body", () => {
      const req1 = createMockRequest(
        "GET",
        "/api/test",
        { value: null },
        { data: undefined }
      );
      const req2 = createMockRequest(
        "GET",
        "/api/test",
        { value: null },
        { data: undefined }
      );

      const key1 = CacheKeyGenerator.generateKey(req1);
      const key2 = CacheKeyGenerator.generateKey(req2);

      expect(key1).toBe(key2);
    });
  });

  describe("generateKeyFromParams()", () => {
    it("should generate consistent hash for same parameters", () => {
      const key1 = CacheKeyGenerator.generateKeyFromParams(
        "GET",
        "/api/users",
        {},
        {}
      );
      const key2 = CacheKeyGenerator.generateKeyFromParams(
        "GET",
        "/api/users",
        {},
        {}
      );

      expect(key1).toBe(key2);
      expect(key1).toHaveLength(32); // MD5 hash length
    });

    it("should generate different hashes for different methods", () => {
      const getKey = CacheKeyGenerator.generateKeyFromParams(
        "GET",
        "/api/users"
      );
      const postKey = CacheKeyGenerator.generateKeyFromParams(
        "POST",
        "/api/users"
      );

      expect(getKey).not.toBe(postKey);
    });

    it("should generate different hashes for different paths", () => {
      const key1 = CacheKeyGenerator.generateKeyFromParams("GET", "/api/users");
      const key2 = CacheKeyGenerator.generateKeyFromParams(
        "GET",
        "/api/products"
      );

      expect(key1).not.toBe(key2);
    });

    it("should generate different hashes for different query parameters", () => {
      const key1 = CacheKeyGenerator.generateKeyFromParams(
        "GET",
        "/api/users",
        { page: 1 }
      );
      const key2 = CacheKeyGenerator.generateKeyFromParams(
        "GET",
        "/api/users",
        { page: 2 }
      );

      expect(key1).not.toBe(key2);
    });

    it("should generate different hashes for different body content", () => {
      const key1 = CacheKeyGenerator.generateKeyFromParams(
        "POST",
        "/api/users",
        {},
        { name: "John" }
      );
      const key2 = CacheKeyGenerator.generateKeyFromParams(
        "POST",
        "/api/users",
        {},
        { name: "Jane" }
      );

      expect(key1).not.toBe(key2);
    });

    it("should handle default empty parameters", () => {
      const key1 = CacheKeyGenerator.generateKeyFromParams(
        "GET",
        "/api/health"
      );
      const key2 = CacheKeyGenerator.generateKeyFromParams(
        "GET",
        "/api/health",
        {},
        {}
      );

      expect(key1).toBe(key2);
    });

    it("should handle complex objects", () => {
      const complexQuery = { filters: { active: true }, sort: "name" };
      const complexBody = {
        user: { name: "John", settings: { theme: "dark" } },
      };

      const key1 = CacheKeyGenerator.generateKeyFromParams(
        "POST",
        "/api/complex",
        complexQuery,
        complexBody
      );
      const key2 = CacheKeyGenerator.generateKeyFromParams(
        "POST",
        "/api/complex",
        complexQuery,
        complexBody
      );

      expect(key1).toBe(key2);
    });

    it("should handle null and undefined parameters", () => {
      const key1 = CacheKeyGenerator.generateKeyFromParams(
        "GET",
        "/api/test",
        null,
        undefined
      );
      const key2 = CacheKeyGenerator.generateKeyFromParams(
        "GET",
        "/api/test",
        null,
        undefined
      );

      expect(key1).toBe(key2);
    });
  });

  describe("Integration between both methods", () => {
    it("should generate same key for equivalent request and manual params", () => {
      const query = { page: 1, limit: 10 };
      const body = { filter: "active" };

      const req = {
        method: "POST",
        path: "/api/search",
        query,
        body,
        headers: {},
        get: jest.fn(() => undefined),
      } as unknown as Request;

      const keyFromRequest = CacheKeyGenerator.generateKey(req);
      const keyFromParams = CacheKeyGenerator.generateKeyFromParams(
        "POST",
        "/api/search",
        query,
        body
      );

      expect(keyFromRequest).toBe(keyFromParams);
    });

    it("should generate different keys when request has auth but params method doesn't", () => {
      const query = { page: 1 };
      const body = {};

      const req = {
        method: "GET",
        path: "/api/users",
        query,
        body,
        headers: { authorization: "Bearer token123" },
        get: jest.fn(() => "Bearer token123"),
      } as unknown as Request;

      const keyFromRequest = CacheKeyGenerator.generateKey(req);
      const keyFromParams = CacheKeyGenerator.generateKeyFromParams(
        "GET",
        "/api/users",
        query,
        body
      );

      expect(keyFromRequest).not.toBe(keyFromParams);
    });
  });
});
