import { Request, Response } from "express";
import { StatsService } from "../services/statsService";
import { formatResponse } from "../utils/response";

export class StatsController {
  private statsService: StatsService;

  constructor() {
    this.statsService = new StatsService();
  }

  async getTotalRequests(req: Request, res: Response) {
    try {
      const result = await this.statsService.getTotalRequests();

      if (result.success) {
        return res
          .status(200)
          .json(formatResponse(true, result.data, result.message));
      } else {
        return res
          .status(500)
          .json(formatResponse(false, null, result.message));
      }
    } catch (error) {
      return res
        .status(500)
        .json(formatResponse(false, null, "Erro interno do servidor"));
    }
  }

  async getResponseTimes(req: Request, res: Response) {
    try {
      const result = await this.statsService.getResponseTimes();

      if (result.success) {
        return res
          .status(200)
          .json(formatResponse(true, result.data, result.message));
      } else {
        return res
          .status(500)
          .json(formatResponse(false, null, result.message));
      }
    } catch (error) {
      return res
        .status(500)
        .json(formatResponse(false, null, "Erro interno do servidor"));
    }
  }

  async getStatusCodeStats(req: Request, res: Response) {
    try {
      const result = await this.statsService.getStatusCodeStats();

      if (result.success) {
        return res
          .status(200)
          .json(formatResponse(true, result.data, result.message));
      } else {
        return res
          .status(500)
          .json(formatResponse(false, null, result.message));
      }
    } catch (error) {
      return res
        .status(500)
        .json(formatResponse(false, null, "Erro interno do servidor"));
    }
  }

  async getPopularEndpoints(req: Request, res: Response) {
    try {
      const result = await this.statsService.getPopularEndpoints();

      if (result.success) {
        return res
          .status(200)
          .json(formatResponse(true, result.data, result.message));
      } else {
        return res
          .status(500)
          .json(formatResponse(false, null, result.message));
      }
    } catch (error) {
      return res
        .status(500)
        .json(formatResponse(false, null, "Erro interno do servidor"));
    }
  }

  async getEndpointStats(req: Request, res: Response) {
    try {
      const { endpoint } = req.params;

      if (!endpoint) {
        return res
          .status(400)
          .json(formatResponse(false, null, "Endpoint é obrigatório"));
      }

      const result = await this.statsService.getEndpointStats(endpoint);

      if (result.success) {
        return res
          .status(200)
          .json(formatResponse(true, result.data, result.message));
      } else {
        return res
          .status(500)
          .json(formatResponse(false, null, result.message));
      }
    } catch (error) {
      return res
        .status(500)
        .json(formatResponse(false, null, "Erro interno do servidor"));
    }
  }
}
