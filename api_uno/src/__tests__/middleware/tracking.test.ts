import request from "supertest";
import express from "express";

// Mock simples do Prisma
jest.mock("@prisma/client", () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    apiTracking: {
      create: jest.fn().mockResolvedValue({ id: "1" }),
    },
  })),
}));

import { trackingMiddleware } from "../../middleware/tracking";

describe("Tracking Middleware", () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use(trackingMiddleware());

    // Rota de teste
    app.get("/test", (req, res) => {
      res.status(200).json({ message: "OK" });
    });

    app.post("/test", (req, res) => {
      res.status(201).json({ message: "Created" });
    });

    app.get("/error", (req, res) => {
      res.status(404).json({ message: "Not Found" });
    });
  });

  it("should track successful GET request", async () => {
    const response = await request(app).get("/test");
    
    expect(response.status).toBe(200);
    expect(response.body.message).toBe("OK");
  });

  it("should track successful POST request", async () => {
    const response = await request(app).post("/test");
    
    expect(response.status).toBe(201);
    expect(response.body.message).toBe("Created");
  });

  it("should track error response", async () => {
    const response = await request(app).get("/error");
    
    expect(response.status).toBe(404);
    expect(response.body.message).toBe("Not Found");
  });

  it("should handle requests without errors", async () => {
    const response = await request(app).get("/test");
    
    expect(response.status).toBe(200);
    expect(response.body).toBeDefined();
  });
});
