import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export interface RequestBreakdown {
  [endpoint: string]: {
    [method: string]: number;
  };
}

export interface ResponseTimeStats {
  [endpoint: string]: {
    avg: number;
    min: number;
    max: number;
  };
}

export interface StatusCodeStats {
  [statusCode: string]: number;
}

export interface PopularEndpointStats {
  most_popular: string;
  request_count: number;
}

export class StatsRepository {
  async getTotalRequests(): Promise<{ total_requests: number; breakdown: RequestBreakdown }> {
    const allRequests = await (prisma as any).apiTracking.findMany({
      select: {
        endpointAccess: true,
        requestMethod: true,
      },
    });

    const breakdown = allRequests.reduce((acc: RequestBreakdown, request: any) => {
      const { endpointAccess, requestMethod } = request;
      
      if (!acc[endpointAccess]) {
        acc[endpointAccess] = {};
      }
      
      if (!acc[endpointAccess][requestMethod]) {
        acc[endpointAccess][requestMethod] = 0;
      }
      
      acc[endpointAccess][requestMethod]++;
      return acc;
    }, {} as RequestBreakdown);

    const total_requests = allRequests.length;

    return { total_requests, breakdown };
  }

  async getResponseTimes(): Promise<ResponseTimeStats> {
    const allRequests = await (prisma as any).apiTracking.findMany({
      select: {
        endpointAccess: true,
        responseTime: true,
      },
    });

    const stats = allRequests.reduce((acc: { [key: string]: { avg: number; min: number; max: number; count: number; sum: number } }, request: any) => {
      const { endpointAccess, responseTime } = request;
      
      if (!acc[endpointAccess]) {
        acc[endpointAccess] = {
          avg: 0,
          min: responseTime,
          max: responseTime,
          count: 0,
          sum: 0,
        };
      }
      
      const current = acc[endpointAccess];
      if (current) {
        current.count++;
        current.sum += responseTime;
        current.min = Math.min(current.min, responseTime);
        current.max = Math.max(current.max, responseTime);
      }
      
      return acc;
    }, {} as { [key: string]: { avg: number; min: number; max: number; count: number; sum: number } });

    const result: ResponseTimeStats = {};
    Object.keys(stats).forEach(endpoint => {
      const current = stats[endpoint];
      if (current) {
        const { count, sum, min, max } = current;
        result[endpoint] = {
          avg: Math.round(sum / count),
          min,
          max,
        };
      }
    });

    return result;
  }

  async getStatusCodeStats(): Promise<StatusCodeStats> {
    const allRequests = await (prisma as any).apiTracking.findMany({
      select: {
        statusCode: true,
      },
    });

    const stats = allRequests.reduce((acc: StatusCodeStats, request: any) => {
      const statusCode = request.statusCode.toString();
      acc[statusCode] = (acc[statusCode] || 0) + 1;
      return acc;
    }, {} as StatusCodeStats);

    return stats;
  }

  async getPopularEndpoints(): Promise<PopularEndpointStats> {
    const allRequests = await (prisma as any).apiTracking.findMany({
      select: {
        endpointAccess: true,
      },
    });

    const endpointCounts = allRequests.reduce((acc: { [endpoint: string]: number }, request: any) => {
      const { endpointAccess } = request;
      acc[endpointAccess] = (acc[endpointAccess] || 0) + 1;
      return acc;
    }, {} as { [endpoint: string]: number });

    const endpoints = Object.keys(endpointCounts);
    if (endpoints.length === 0) {
      return { most_popular: "", request_count: 0 };
    }

    const most_popular = endpoints.reduce((a, b) => {
      const countA = endpointCounts[a] || 0;
      const countB = endpointCounts[b] || 0;
      return countA > countB ? a : b;
    });

    const request_count = endpointCounts[most_popular] || 0;

    return { most_popular, request_count };
  }

  async getEndpointStats(endpoint: string): Promise<{
    total_requests: number;
    avg_response_time: number;
    status_codes: StatusCodeStats;
  }> {
    const requests = await (prisma as any).apiTracking.findMany({
      where: {
        endpointAccess: endpoint,
      },
      select: {
        responseTime: true,
        statusCode: true,
      },
    });

    if (requests.length === 0) {
      return {
        total_requests: 0,
        avg_response_time: 0,
        status_codes: {},
      };
    }

    const total_requests = requests.length;
    const avg_response_time = Math.round(
      requests.reduce((sum: number, req: any) => sum + req.responseTime, 0) / total_requests
    );

    const status_codes = requests.reduce((acc: StatusCodeStats, request: any) => {
      const statusCode = request.statusCode.toString();
      acc[statusCode] = (acc[statusCode] || 0) + 1;
      return acc;
    }, {} as StatusCodeStats);

    return { total_requests, avg_response_time, status_codes };
  }
}
