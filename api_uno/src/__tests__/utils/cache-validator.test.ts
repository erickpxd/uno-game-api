import { CacheValidator } from "../../utils/cache-validator";
import { MemoizationConfig } from "../../types/memoization";
import { Request } from "express";

describe("CacheValidator", () => {
  let mockConfig: MemoizationConfig;

  beforeEach(() => {
    mockConfig = {
      maxSize: 100,
      ttl: 1000,
      cleanupInterval: 60000,
      includePaths: ["/api/users", "/api/products/*", "/health"],
      includeMethods: ["GET", "POST"],
      enableLogging: false,
    };
  });

  describe("shouldCache()", () => {
    const createMockRequest = (
      method: string,
      path: string,
      body: any = {}
    ): Request => {
      return {
        method,
        path,
        body,
      } as Request;
    };

    describe("Method validation", () => {
      it("should return false for methods not in includeMethods", () => {
        const req = createMockRequest("DELETE", "/api/users");

        expect(CacheValidator.shouldCache(req, mockConfig)).toBe(false);
      });

      it("should proceed to path validation for allowed methods", () => {
        const req = createMockRequest("GET", "/api/users");

        expect(CacheValidator.shouldCache(req, mockConfig)).toBe(true);
      });

      it("should handle multiple allowed methods", () => {
        const getReq = createMockRequest("GET", "/api/users");
        const postReq = createMockRequest("POST", "/api/users");
        const putReq = createMockRequest("PUT", "/api/users");

        expect(CacheValidator.shouldCache(getReq, mockConfig)).toBe(true);
        expect(CacheValidator.shouldCache(postReq, mockConfig)).toBe(true); // POST with empty body
        expect(CacheValidator.shouldCache(putReq, mockConfig)).toBe(false); // Not in includeMethods
      });
    });

    describe("Path validation", () => {
      it("should return false for paths not matching includePaths", () => {
        const req = createMockRequest("GET", "/api/orders");

        expect(CacheValidator.shouldCache(req, mockConfig)).toBe(false);
      });

      it("should match exact paths", () => {
        const req = createMockRequest("GET", "/health");

        expect(CacheValidator.shouldCache(req, mockConfig)).toBe(true);
      });

      it("should match paths with startsWith", () => {
        const req = createMockRequest("GET", "/api/users/123");

        expect(CacheValidator.shouldCache(req, mockConfig)).toBe(true);
      });

      it("should handle wildcard patterns", () => {
        const req1 = createMockRequest("GET", "/api/products/123");
        const req2 = createMockRequest("GET", "/api/products/abc/details");

        expect(CacheValidator.shouldCache(req1, mockConfig)).toBe(true);
        expect(CacheValidator.shouldCache(req2, mockConfig)).toBe(true);
      });

      it("should not match paths that don't fit wildcard pattern", () => {
        const req = createMockRequest("GET", "/api/categories/123");

        expect(CacheValidator.shouldCache(req, mockConfig)).toBe(false);
      });
    });

    describe("GET method handling", () => {
      it("should return true for GET requests with matching path", () => {
        const req = createMockRequest("GET", "/api/users");

        expect(CacheValidator.shouldCache(req, mockConfig)).toBe(true);
      });

      it("should work with GET and wildcards", () => {
        const req = createMockRequest("GET", "/api/products/mobile");

        expect(CacheValidator.shouldCache(req, mockConfig)).toBe(true);
      });
    });

    describe("Non-GET method handling", () => {
      it("should return true for non-GET methods with empty body", () => {
        const req = createMockRequest("POST", "/api/users", {});

        expect(CacheValidator.shouldCache(req, mockConfig)).toBe(true);
      });

      it("should return false for non-GET methods with non-empty body", () => {
        const req = createMockRequest("POST", "/api/users", { name: "John" });

        expect(CacheValidator.shouldCache(req, mockConfig)).toBe(false);
      });

      it("should handle various body types", () => {
        const reqEmptyObj = createMockRequest("POST", "/api/users", {});
        const reqWithData = createMockRequest("POST", "/api/users", { id: 1 });
        const reqWithArray = createMockRequest("POST", "/api/users", {
          items: [],
        });

        expect(CacheValidator.shouldCache(reqEmptyObj, mockConfig)).toBe(true);
        expect(CacheValidator.shouldCache(reqWithData, mockConfig)).toBe(false);
        expect(CacheValidator.shouldCache(reqWithArray, mockConfig)).toBe(
          false
        );
      });
    });

    describe("Complex scenarios", () => {
      it("should handle empty includePaths", () => {
        const emptyConfig = { ...mockConfig, includePaths: [] };
        const req = createMockRequest("GET", "/api/users");

        expect(CacheValidator.shouldCache(req, emptyConfig)).toBe(false);
      });

      it("should handle empty includeMethods", () => {
        const emptyConfig = { ...mockConfig, includeMethods: [] };
        const req = createMockRequest("GET", "/api/users");

        expect(CacheValidator.shouldCache(req, emptyConfig)).toBe(false);
      });

      it("should handle multiple wildcard patterns", () => {
        const config = {
          ...mockConfig,
          includePaths: ["/api/v1/*", "/api/v2/*", "/static/*"],
        };

        const req1 = createMockRequest("GET", "/api/v1/users");
        const req2 = createMockRequest("GET", "/api/v2/products");
        const req3 = createMockRequest("GET", "/static/images/logo.png");
        const req4 = createMockRequest("GET", "/api/v3/data");

        expect(CacheValidator.shouldCache(req1, config)).toBe(true);
        expect(CacheValidator.shouldCache(req2, config)).toBe(true);
        expect(CacheValidator.shouldCache(req3, config)).toBe(true);
        expect(CacheValidator.shouldCache(req4, config)).toBe(false);
      });
    });
  });

  describe("isCacheableMethod()", () => {
    it("should return true for GET method", () => {
      expect(CacheValidator.isCacheableMethod("GET")).toBe(true);
    });

    it("should return true for HEAD method", () => {
      expect(CacheValidator.isCacheableMethod("HEAD")).toBe(true);
    });

    it("should return false for POST method", () => {
      expect(CacheValidator.isCacheableMethod("POST")).toBe(false);
    });

    it("should return false for PUT method", () => {
      expect(CacheValidator.isCacheableMethod("PUT")).toBe(false);
    });

    it("should return false for DELETE method", () => {
      expect(CacheValidator.isCacheableMethod("DELETE")).toBe(false);
    });

    it("should return false for PATCH method", () => {
      expect(CacheValidator.isCacheableMethod("PATCH")).toBe(false);
    });

    it("should be case sensitive", () => {
      expect(CacheValidator.isCacheableMethod("get")).toBe(false);
      expect(CacheValidator.isCacheableMethod("Get")).toBe(false);
    });
  });

  describe("isCacheablePath()", () => {
    const includePaths = [
      "/api/users",
      "/api/products/*",
      "/health",
      "/static/*",
    ];

    it("should return true for exact path matches", () => {
      expect(CacheValidator.isCacheablePath("/api/users", includePaths)).toBe(
        true
      );
      expect(CacheValidator.isCacheablePath("/health", includePaths)).toBe(
        true
      );
    });

    it("should return true for paths that start with included paths", () => {
      expect(
        CacheValidator.isCacheablePath("/api/users/123", includePaths)
      ).toBe(true);
      expect(
        CacheValidator.isCacheablePath("/api/users/123/profile", includePaths)
      ).toBe(true);
    });

    it("should return true for wildcard matches", () => {
      expect(
        CacheValidator.isCacheablePath("/api/products/123", includePaths)
      ).toBe(true);
      expect(
        CacheValidator.isCacheablePath(
          "/api/products/abc/details",
          includePaths
        )
      ).toBe(true);
      expect(
        CacheValidator.isCacheablePath("/static/css/style.css", includePaths)
      ).toBe(true);
    });

    it("should return false for non-matching paths", () => {
      expect(CacheValidator.isCacheablePath("/api/orders", includePaths)).toBe(
        false
      );
      expect(CacheValidator.isCacheablePath("/admin/users", includePaths)).toBe(
        false
      );
      expect(CacheValidator.isCacheablePath("/other", includePaths)).toBe(
        false
      );
    });

    it("should handle empty includePaths array", () => {
      expect(CacheValidator.isCacheablePath("/api/users", [])).toBe(false);
    });

    it("should handle complex wildcard patterns", () => {
      const complexPaths = ["/api/v*/users", "/files/*.pdf", "/images/*/*.jpg"];

      expect(
        CacheValidator.isCacheablePath("/api/v1/users", complexPaths)
      ).toBe(true);
      expect(
        CacheValidator.isCacheablePath("/api/v2/users", complexPaths)
      ).toBe(true);
      expect(
        CacheValidator.isCacheablePath("/files/document.pdf", complexPaths)
      ).toBe(true);
      expect(
        CacheValidator.isCacheablePath(
          "/images/profile/avatar.jpg",
          complexPaths
        )
      ).toBe(true);

      expect(
        CacheValidator.isCacheablePath("/api/v1/products", complexPaths)
      ).toBe(false);
      expect(
        CacheValidator.isCacheablePath("/files/document.txt", complexPaths)
      ).toBe(false);
    });

    it("should handle edge cases with wildcards", () => {
      const edgePaths = ["*", "/api/*", "*users*"];

      expect(CacheValidator.isCacheablePath("/anything", edgePaths)).toBe(true);
      expect(CacheValidator.isCacheablePath("/api/anything", edgePaths)).toBe(
        true
      );
      expect(CacheValidator.isCacheablePath("/api/users/test", edgePaths)).toBe(
        true
      );
      expect(
        CacheValidator.isCacheablePath("/test/users/more", edgePaths)
      ).toBe(true);
    });
  });
});
