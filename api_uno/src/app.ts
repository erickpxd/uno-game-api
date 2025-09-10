import express, { Express } from "express";
import cors from "cors";
import helmet from "helmet";
import routes from "./routes";
import {
  errorHandler,
  notFoundHandler,
  requestLogger,
  validateContentType,
  trackingMiddleware,
} from "./middleware";
import { formatResponse } from "./utils/response";
import { setupGlobalErrorHandling } from "./utils/logger";

import YAML from "yamljs";
import swaggerUi from "swagger-ui-express";
import path from "path";

// Carrega o arquivo YAML
const swaggerDocument = YAML.load(path.join(__dirname, "swagger.yaml"));

const app = express();

// Configurar tratamento global de erros (somente em produção)
if (process.env.NODE_ENV !== "test") {
  setupGlobalErrorHandling();
}
const setupSwagger = (app: Express): void => {
  // Rota para servir a UI do Swagger
  app.use("/api-docs", swaggerUi.serve);
  app.get("/api-docs", swaggerUi.setup(swaggerDocument));
};

// Middleware de segurança e logs
app.use(helmet());
app.use(cors());
app.use(requestLogger);

// Middleware de rastreamento (deve vir antes das rotas)
app.use(trackingMiddleware());

// Middleware de parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Configuração do Swagger
setupSwagger(app);

// Validação de Content-Type
app.use(validateContentType);

// Rota de health check
app.get("/health", (req, res) => {
  res.json(
    formatResponse(
      true,
      { status: "OK", timestamp: new Date().toISOString() },
      "Servidor funcionando"
    )
  );
});

// Rota principal
app.get("/", (req, res) => {
  res.json({
    message: "API UNO - Jogo de Cartas",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      players: "/api/players",
      games: "/api/games",
      cards: "/api/cards",
      scores: "/api/scores",
      stats: "/api/stats",
      uno: "/api/uno",
      websocket: "/api/websocket",
      cache: "/api/cache",
    },
    docs: {
      health: "/health",
      swagger: "/api-docs",
    },
    realtime: {
      websocket: "ws://localhost:3000",
      description: "Real-time game updates via WebSocket",
    },
  });
});

// Rotas da API
app.use("/api", routes);

// Middleware de tratamento de erros
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
