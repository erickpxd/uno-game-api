import { StatsRepository } from "../repositories/statsRepository";

export class StatsService {
  private statsRepository: StatsRepository;

  constructor() {
    this.statsRepository = new StatsRepository();
  }

  async getTotalRequests() {
    try {
      const stats = await this.statsRepository.getTotalRequests();
      return {
        success: true,
        data: stats,
        message: "Estatísticas de requisições obtidas com sucesso",
      };
    } catch (error) {
      return {
        success: false,
        data: null,
        message: "Erro ao obter estatísticas de requisições",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      };
    }
  }

  async getResponseTimes() {
    try {
      const stats = await this.statsRepository.getResponseTimes();
      return {
        success: true,
        data: stats,
        message: "Estatísticas de tempo de resposta obtidas com sucesso",
      };
    } catch (error) {
      return {
        success: false,
        data: null,
        message: "Erro ao obter estatísticas de tempo de resposta",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      };
    }
  }

  async getStatusCodeStats() {
    try {
      const stats = await this.statsRepository.getStatusCodeStats();
      return {
        success: true,
        data: stats,
        message: "Estatísticas de códigos de status obtidas com sucesso",
      };
    } catch (error) {
      return {
        success: false,
        data: null,
        message: "Erro ao obter estatísticas de códigos de status",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      };
    }
  }

  async getPopularEndpoints() {
    try {
      const stats = await this.statsRepository.getPopularEndpoints();
      return {
        success: true,
        data: stats,
        message: "Estatísticas de endpoints populares obtidas com sucesso",
      };
    } catch (error) {
      return {
        success: false,
        data: null,
        message: "Erro ao obter estatísticas de endpoints populares",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      };
    }
  }

  async getEndpointStats(endpoint: string) {
    try {
      const stats = await this.statsRepository.getEndpointStats(endpoint);
      return {
        success: true,
        data: stats,
        message: `Estatísticas do endpoint ${endpoint} obtidas com sucesso`,
      };
    } catch (error) {
      return {
        success: false,
        data: null,
        message: `Erro ao obter estatísticas do endpoint ${endpoint}`,
        error: error instanceof Error ? error.message : "Erro desconhecido",
      };
    }
  }
}
