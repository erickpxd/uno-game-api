import { Router } from "express";
import { StatsController } from "../controllers";

const router = Router();
const statsController = new StatsController();

// ========== ROTAS DE ESTATÍSTICAS ==========

// Endpoint 1: /stats/requests - Retorna o número total de solicitações feitas à API
router.get("/requests", statsController.getTotalRequests.bind(statsController));

// Endpoint 2: /stats/response-times - Retorna os tempos de resposta médio, mínimo e máximo para cada endpoint
router.get("/response-times", statsController.getResponseTimes.bind(statsController));

// Endpoint 3: /stats/status-codes - Fornece um resumo dos códigos de status retornados pela API
router.get("/status-codes", statsController.getStatusCodeStats.bind(statsController));

// Endpoint 4: /stats/popular-endpoints - Lista os endpoints mais frequentemente acessados
router.get("/popular-endpoints", statsController.getPopularEndpoints.bind(statsController));

// Endpoint adicional: /stats/endpoint/:endpoint - Estatísticas específicas de um endpoint
router.get("/endpoint/:endpoint", statsController.getEndpointStats.bind(statsController));

export default router;
