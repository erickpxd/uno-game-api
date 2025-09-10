import { Request, Response } from "express";
import { StatsController } from "../../controllers/statsController";
import { StatsService } from "../../services/statsService";

// Mock do serviço
jest.mock("../../services/statsService");

describe("StatsController", () => {
  let statsController: StatsController;
  let mockStatsService: jest.Mocked<StatsService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;

  beforeEach(() => {
    statsController = new StatsController();
    mockStatsService = new StatsService() as jest.Mocked<StatsService>;
    
    // Substitui a instância do serviço no controller
    (statsController as any).statsService = mockStatsService;

    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnThis();
    
    mockRequest = {};
    mockResponse = {
      json: mockJson,
      status: mockStatus,
    };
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

      mockStatsService.getTotalRequests.mockResolvedValue({
        success: true,
        data: mockData,
        message: "Success",
      });

      await statsController.getTotalRequests(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockData,
        message: "Success",
        errors: [],
      });
    });

    it("should return error response when service fails", async () => {
      mockStatsService.getTotalRequests.mockResolvedValue({
        success: false,
        data: null,
        message: "Service error",
        error: "Database connection failed",
      });

      await statsController.getTotalRequests(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Service error",
        errors: [],
      });
    });

    it("should handle service exceptions", async () => {
      mockStatsService.getTotalRequests.mockRejectedValue(new Error("Unexpected error"));

      await statsController.getTotalRequests(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        data: null,
        message: "Erro interno do servidor",
        errors: [],
      });
    });
  });

  describe("getResponseTimes", () => {
    it("should return success response with response time data", async () => {
      const mockData = {
        "/api/users": { avg: 120, min: 50, max: 300 },
        "/api/games": { avg: 200, min: 100, max: 500 },
      };

      mockStatsService.getResponseTimes.mockResolvedValue({
        success: true,
        data: mockData,
        message: "Success",
      });

      await statsController.getResponseTimes(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockData,
        message: "Success",
        errors: [],
      });
    });
  });

  describe("getStatusCodeStats", () => {
    it("should return success response with status code data", async () => {
      const mockData = {
        "200": 130,
        "404": 10,
        "500": 10,
      };

      mockStatsService.getStatusCodeStats.mockResolvedValue({
        success: true,
        data: mockData,
        message: "Success",
      });

      await statsController.getStatusCodeStats(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockData,
        message: "Success",
        errors: [],
      });
    });
  });

  describe("getPopularEndpoints", () => {
    it("should return success response with popular endpoint data", async () => {
      const mockData = {
        most_popular: "/api/users",
        request_count: 80,
      };

      mockStatsService.getPopularEndpoints.mockResolvedValue({
        success: true,
        data: mockData,
        message: "Success",
      });

      await statsController.getPopularEndpoints(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockData,
        message: "Success",
        errors: [],
      });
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

      mockRequest.params = { endpoint };

      mockStatsService.getEndpointStats.mockResolvedValue({
        success: true,
        data: mockData,
        message: "Success",
      });

      await statsController.getEndpointStats(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatsService.getEndpointStats).toHaveBeenCalledWith(endpoint);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockData,
        message: "Success",
        errors: [],
      });
    });
  });
});
