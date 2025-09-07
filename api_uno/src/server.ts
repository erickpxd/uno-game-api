import app from "./app";
import { config } from "./config";
import { disconnectDatabase, checkDatabaseConnection } from "./database/client";
import { logInfo, logError, setupGlobalErrorHandling } from "./utils/logger";

const startServer = async () => {
  try {
    // Verificar conexão com o banco de dados
    const dbConnected = await checkDatabaseConnection();
    if (!dbConnected) {
      logError("Falha na conexão com o banco de dados");
      process.exit(1);
    }
    logInfo("Conexão com o banco de dados estabelecida");

    // Iniciar servidor
    const server = app.listen(config.port, () => {
      console.log(`🚀 Servidor rodando na porta ${config.port}`);
      console.log(`📖 API disponível em: http://localhost:${config.port}`);
      console.log(`🏥 Health check: http://localhost:${config.port}/health`);
      console.log(`🌍 Ambiente: ${config.nodeEnv}`);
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
