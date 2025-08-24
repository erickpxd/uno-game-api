import express from "express";
import cors from "cors";
import helmet from "helmet";
import routes from "./routes";
import {
  errorHandler,
  notFoundHandler,
  requestLogger,
  validateContentType,
} from "./middleware";
import { formatResponse } from "./utils/response";
import { setupGlobalErrorHandling } from "./utils/logger";

const app = express();

// Configurar tratamento global de erros
setupGlobalErrorHandling();

// Middleware de segurança e logs
app.use(helmet());
app.use(cors());
app.use(requestLogger);

// Middleware de parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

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
    },
    docs: {
      health: "/health",
    },
  });
});

// Rotas da API
app.use("/api", routes);

// Middleware de tratamento de erros
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
