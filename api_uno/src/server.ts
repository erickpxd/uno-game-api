import app from "./app";
import { config } from "./config";
import { disconnectDatabase, checkDatabaseConnection } from "./database/client";
import { logInfo, logError, setupGlobalErrorHandling } from "./utils/logger";
import { createServer } from "http";
import WebSocketService from "./services/websocketService";

const startServer = async () => {
  try {
    // Verificar conexão com o banco de dados
    const dbConnected = await checkDatabaseConnection();
    if (!dbConnected) {
      logError("Falha na conexão com o banco de dados");
      process.exit(1);
    }
    logInfo("Conexão com o banco de dados estabelecida");

    // Criar servidor HTTP
    const httpServer = createServer(app);

    // Inicializar WebSocket
    const wsService = new WebSocketService(httpServer);

    // Configurar limpeza periódica de conexões inativas
    setInterval(() => {
      wsService.cleanupInactiveConnections();
    }, 5 * 60 * 1000); // A cada 5 minutos

    // Iniciar servidor
    const server = httpServer.listen(config.port, () => {
      console.log(`🚀 Servidor rodando na porta ${config.port}`);
      console.log(`📖 API disponível em: http://localhost:${config.port}`);
      console.log(`🏥 Health check: http://localhost:${config.port}/health`);
      console.log(`🌍 Ambiente: ${config.nodeEnv}`);
      console.log(`🔌 WebSocket disponível em: ws://localhost:${config.port}`);
      console.log("Documentação disponível em http://localhost:3000/api-docs");
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logInfo(`Recebido sinal ${signal}. Encerrando servidor...`);

      server.close(async () => {
        logInfo("Servidor HTTP fechado");

        try {
          await disconnectDatabase();
          logInfo("Conexão com banco de dados fechada");
        } catch (error) {
          logError("Erro ao fechar conexão com banco", error);
        }

        logInfo("Processo encerrado graciosamente");
        process.exit(0);
      });
    };

    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  } catch (error) {
    logError("Erro ao iniciar servidor", error);
    process.exit(1);
  }
};

startServer();
