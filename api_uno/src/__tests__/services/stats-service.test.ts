import { StatsService } from "../../services/statsService";
import { StatsRepository } from "../../repositories/statsRepository";

// Mock do repositório
jest.mock("../../repositories/statsRepository");

describe("StatsService", () => {
  let statsService: StatsService;
  let mockStatsRepository: jest.Mocked<StatsRepository>;

  beforeEach(() => {
    statsService = new StatsService();
    mockStatsRepository = new StatsRepository() as jest.Mocked<StatsRepository>;
    
    // Substitui a instância do repositório no serviço
    (statsService as any).statsRepository = mockStatsRepository;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getTotalRequests", () => {
    it("should return success response with data", async () => {
      const mockData = {
        total_requests: 150,
        breakdown: {
          "/api/users": { GET: 50, POST: 30 },
          "/api/games": { GET: 40, POST: 30 },
        },
      };

      mockStatsRepository.getTotalRequests.mockResolvedValue(mockData);

      const result = await statsService.getTotalRequests();

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockData);
      expect(result.message).toBe("Estatísticas de requisições obtidas com sucesso");
      expect(mockStatsRepository.getTotalRequests).toHaveBeenCalledTimes(1);
    });

    it("should handle repository errors", async () => {
      const error = new Error("Database connection failed");
      mockStatsRepository.getTotalRequests.mockRejectedValue(error);

      const result = await statsService.getTotalRequests();

      expect(result.success).toBe(false);
      expect(result.data).toBeNull();
      expect(result.message).toBe("Erro ao obter estatísticas de requisições");
      expect(result.error).toBe("Database connection failed");
    });
  });

  describe("getResponseTimes", () => {
    it("should return success response with response time data", async () => {
      const mockData = {
        "/api/users": { avg: 120, min: 50, max: 300 },
        "/api/games": { avg: 200, min: 100, max: 500 },
      };

      mockStatsRepository.getResponseTimes.mockResolvedValue(mockData);

      const result = await statsService.getResponseTimes();

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockData);
      expect(result.message).toBe("Estatísticas de tempo de resposta obtidas com sucesso");
    });

    it("should handle repository errors", async () => {
      const error = new Error("Query failed");
      mockStatsRepository.getResponseTimes.mockRejectedValue(error);

      const result = await statsService.getResponseTimes();

      expect(result.success).toBe(false);
      expect(result.data).toBeNull();
      expect(result.message).toBe("Erro ao obter estatísticas de tempo de resposta");
      expect(result.error).toBe("Query failed");
    });
  });

  describe("getStatusCodeStats", () => {
    it("should return success response with status code data", async () => {
      const mockData = {
        "200": 130,
        "404": 10,
        "500": 10,
      };

      mockStatsRepository.getStatusCodeStats.mockResolvedValue(mockData);

      const result = await statsService.getStatusCodeStats();

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockData);
      expect(result.message).toBe("Estatísticas de códigos de status obtidas com sucesso");
    });

    it("should handle repository errors", async () => {
      const error = new Error("Invalid query");
      mockStatsRepository.getStatusCodeStats.mockRejectedValue(error);

      const result = await statsService.getStatusCodeStats();

      expect(result.success).toBe(false);
      expect(result.data).toBeNull();
      expect(result.message).toBe("Erro ao obter estatísticas de códigos de status");
      expect(result.error).toBe("Invalid query");
    });
  });

  describe("getPopularEndpoints", () => {
    it("should return success response with popular endpoint data", async () => {
      const mockData = {
        most_popular: "/api/users",
        request_count: 80,
      };

      mockStatsRepository.getPopularEndpoints.mockResolvedValue(mockData);

      const result = await statsService.getPopularEndpoints();

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockData);
      expect(result.message).toBe("Estatísticas de endpoints populares obtidas com sucesso");
    });

    it("should handle repository errors", async () => {
      const error = new Error("No data available");
      mockStatsRepository.getPopularEndpoints.mockRejectedValue(error);

      const result = await statsService.getPopularEndpoints();

      expect(result.success).toBe(false);
      expect(result.data).toBeNull();
      expect(result.message).toBe("Erro ao obter estatísticas de endpoints populares");
      expect(result.error).toBe("No data available");
    });
  });

  describe("getEndpointStats", () => {
    it("should return success response with specific endpoint data", async () => {
      const endpoint = "/api/users";
      const mockData = {
        total_requests: 50,
        avg_response_time: 150,
        status_codes: { "200": 45, "404": 5 },
      };

      mockStatsRepository.getEndpointStats.mockResolvedValue(mockData);

      const result = await statsService.getEndpointStats(endpoint);

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockData);
      expect(result.message).toBe(`Estatísticas do endpoint ${endpoint} obtidas com sucesso`);
      expect(mockStatsRepository.getEndpointStats).toHaveBeenCalledWith(endpoint);
    });

    it("should handle repository errors", async () => {
      const endpoint = "/api/nonexistent";
      const error = new Error("Endpoint not found");
      mockStatsRepository.getEndpointStats.mockRejectedValue(error);

      const result = await statsService.getEndpointStats(endpoint);

      expect(result.success).toBe(false);
      expect(result.data).toBeNull();
      expect(result.message).toBe(`Erro ao obter estatísticas do endpoint ${endpoint}`);
      expect(result.error).toBe("Endpoint not found");
    });
  });
});
