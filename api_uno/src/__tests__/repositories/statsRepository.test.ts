import { StatsRepository } from '../../repositories/statsRepository';
import { prisma } from '../../database/client';

// Mock Prisma
jest.mock('../../database/client', () => ({
  prisma: {
    apiTracking: {
      count: jest.fn(),
      groupBy: jest.fn(),
      findMany: jest.fn(),
      aggregate: jest.fn(),
    },
  },
}));

describe('StatsRepository', () => {
  let statsRepository: StatsRepository;
  const mockPrisma = prisma as jest.Mocked<typeof prisma> & {
    apiTracking: {
      count: jest.MockedFunction<any>;
      groupBy: jest.MockedFunction<any>;
      findMany: jest.MockedFunction<any>;
      aggregate: jest.MockedFunction<any>;
    };
  };

  beforeEach(() => {
    statsRepository = new StatsRepository();
    jest.clearAllMocks();
  });

  describe('getTotalRequests', () => {
    it('should return total request count', async () => {
      const mockRequests = [
        { endpointAccess: '/api/players', requestMethod: 'GET' },
        { endpointAccess: '/api/players', requestMethod: 'POST' },
        { endpointAccess: '/api/games', requestMethod: 'GET' },
      ];

      mockPrisma.apiTracking.findMany.mockResolvedValue(mockRequests);

      const result = await statsRepository.getTotalRequests();

      expect(result.total_requests).toBe(3);
      expect(result.breakdown).toEqual({
        '/api/players': { GET: 1, POST: 1 },
        '/api/games': { GET: 1 },
      });
      expect(mockPrisma.apiTracking.findMany).toHaveBeenCalledWith({
        select: {
          endpointAccess: true,
          requestMethod: true,
        },
      });
    });

    it('should handle database error', async () => {
      mockPrisma.apiTracking.findMany.mockRejectedValue(new Error('Database error'));

      await expect(statsRepository.getTotalRequests()).rejects.toThrow('Database error');
    });

    it('should handle empty results', async () => {
      mockPrisma.apiTracking.findMany.mockResolvedValue([]);

      const result = await statsRepository.getTotalRequests();

      expect(result.total_requests).toBe(0);
      expect(result.breakdown).toEqual({});
    });
  });

  describe('getResponseTimes', () => {
    it('should return response times by endpoint', async () => {
      const mockRequests = [
        { endpointAccess: '/api/players', responseTime: 100 },
        { endpointAccess: '/api/players', responseTime: 200 },
        { endpointAccess: '/api/games', responseTime: 150 },
        { endpointAccess: '/api/games', responseTime: 250 },
      ];

      mockPrisma.apiTracking.findMany.mockResolvedValue(mockRequests);

      const result = await statsRepository.getResponseTimes();

      expect(result).toEqual({
        '/api/players': {
          avg: 150,
          min: 100,
          max: 200,
        },
        '/api/games': {
          avg: 200,
          min: 150,
          max: 250,
        },
      });
    });

    it('should handle null response times', async () => {
      const mockRequests = [
        { endpointAccess: '/api/players', responseTime: null },
        { endpointAccess: '/api/players', responseTime: 100 },
      ];

      mockPrisma.apiTracking.findMany.mockResolvedValue(mockRequests);

      const result = await statsRepository.getResponseTimes();

      expect(result).toEqual({
        '/api/players': {
          avg: 50, // (0 + 100) / 2
          min: 0,  // null se torna 0
          max: 100,
        },
      });
    });

    it('should handle empty results', async () => {
      mockPrisma.apiTracking.findMany.mockResolvedValue([]);

      const result = await statsRepository.getResponseTimes();

      expect(result).toEqual({});
    });
  });

  describe('getStatusCodeStats', () => {
    it('should return status code statistics', async () => {
      const mockRequests = [
        { statusCode: 200 },
        { statusCode: 200 },
        { statusCode: 404 },
        { statusCode: 500 },
      ];

      mockPrisma.apiTracking.findMany.mockResolvedValue(mockRequests);

      const result = await statsRepository.getStatusCodeStats();

      expect(result).toEqual({
        '200': 2,
        '404': 1,
        '500': 1,
      });
    });

    it('should handle empty results', async () => {
      mockPrisma.apiTracking.findMany.mockResolvedValue([]);

      const result = await statsRepository.getStatusCodeStats();

      expect(result).toEqual({});
    });
  });

  describe('getPopularEndpoints', () => {
    it('should return popular endpoints', async () => {
      const mockRequests = [
        { endpointAccess: '/api/players' },
        { endpointAccess: '/api/players' },
        { endpointAccess: '/api/players' },
        { endpointAccess: '/api/games' },
        { endpointAccess: '/api/games' },
        { endpointAccess: '/api/cards' },
      ];

      mockPrisma.apiTracking.findMany.mockResolvedValue(mockRequests);

      const result = await statsRepository.getPopularEndpoints();

      expect(result).toEqual({
        most_popular: '/api/players',
        request_count: 3,
      });
    });

    it('should handle empty results', async () => {
      mockPrisma.apiTracking.findMany.mockResolvedValue([]);

      const result = await statsRepository.getPopularEndpoints();

      expect(result).toEqual({
        most_popular: '',
        request_count: 0,
      });
    });
  });

  describe('getEndpointStats', () => {
    it('should return specific endpoint statistics', async () => {
      const mockRequests = [
        {
          endpointAccess: '/api/players',
          requestMethod: 'GET',
          statusCode: 200,
          responseTime: 120,
          timestamp: new Date('2023-01-01T10:00:00Z'),
        },
        {
          endpointAccess: '/api/players',
          requestMethod: 'POST',
          statusCode: 201,
          responseTime: 150,
          timestamp: new Date('2023-01-01T11:00:00Z'),
        },
      ];

      mockPrisma.apiTracking.findMany.mockResolvedValue(mockRequests);

      const result = await statsRepository.getEndpointStats('/api/players');

      expect(result).toEqual({
        total_requests: 2,
        avg_response_time: 135,
        status_codes: {
          '200': 1,
          '201': 1,
        },
      });

      expect(mockPrisma.apiTracking.findMany).toHaveBeenCalledWith({
        where: { endpointAccess: '/api/players' },
        select: {
          statusCode: true,
          responseTime: true,
        },
      });
    });

    it('should return empty stats for non-existent endpoint', async () => {
      mockPrisma.apiTracking.findMany.mockResolvedValue([]);

      const result = await statsRepository.getEndpointStats('/api/nonexistent');

      expect(result).toEqual({
        total_requests: 0,
        avg_response_time: 0,
        status_codes: {},
      });
    });

    it('should handle null response times in endpoint stats', async () => {
      const mockRequests = [
        {
          statusCode: 200,
          responseTime: null,
        },
        {
          statusCode: 200,
          responseTime: 100,
        },
      ];

      mockPrisma.apiTracking.findMany.mockResolvedValue(mockRequests);

      const result = await statsRepository.getEndpointStats('/api/players');

      expect(result).toEqual({
        total_requests: 2,
        avg_response_time: 50, // (0 + 100) / 2 = 50
        status_codes: {
          '200': 2,
        },
      });
    });
  });
});