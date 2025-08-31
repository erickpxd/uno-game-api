import { StatsRepository } from "../../repositories/statsRepository";

describe("StatsRepository", () => {
  let statsRepository: StatsRepository;

  beforeEach(() => {
    statsRepository = new StatsRepository();
  });

  it("should be defined", () => {
    expect(statsRepository).toBeDefined();
  });

  it("should have required methods", () => {
    expect(typeof statsRepository.getTotalRequests).toBe("function");
    expect(typeof statsRepository.getResponseTimes).toBe("function");
    expect(typeof statsRepository.getStatusCodeStats).toBe("function");
    expect(typeof statsRepository.getPopularEndpoints).toBe("function");
    expect(typeof statsRepository.getEndpointStats).toBe("function");
  });

  it("should be an instance of StatsRepository", () => {
    expect(statsRepository).toBeInstanceOf(StatsRepository);
  });
});
