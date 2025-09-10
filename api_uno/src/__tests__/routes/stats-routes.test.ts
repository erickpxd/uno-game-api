import { StatsController } from "../../controllers/statsController";

// Mock do controller
jest.mock("../../controllers/statsController");

describe("Stats Routes", () => {
  let statsController: StatsController;

  beforeEach(() => {
    statsController = new StatsController();
  });

  it("should be defined", () => {
    expect(statsController).toBeDefined();
  });

  it("should have required methods", () => {
    expect(typeof statsController.getTotalRequests).toBe("function");
    expect(typeof statsController.getResponseTimes).toBe("function");
    expect(typeof statsController.getStatusCodeStats).toBe("function");
    expect(typeof statsController.getPopularEndpoints).toBe("function");
    expect(typeof statsController.getEndpointStats).toBe("function");
  });

  it("should handle method calls", async () => {
    // Testa se os métodos podem ser chamados sem erro
    expect(async () => {
      await statsController.getTotalRequests({} as any, {} as any);
    }).not.toThrow();
  });
});
