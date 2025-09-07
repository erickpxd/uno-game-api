import app from "./app";
import { config } from "./config";
import { disconnectDatabase, checkDatabaseConnection } from "./database/client";

const startServer = async () => {
  try {
    // Verificar conexão com o banco de dados
    const dbConnected = await checkDatabaseConnection();
    if (!dbConnected) {
      console.error("❌ Falha na conexão com o banco de dados");
      process.exit(1);
    }
    console.log("✅ Conexão com o banco de dados estabelecida");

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
      console.log(`🔄 Recebido sinal ${signal}. Encerrando servidor...`);

      server.close(async () => {
        console.log("🔄 Servidor HTTP fechado");

        try {
          await disconnectDatabase();
          console.log("🔄 Conexão com banco de dados fechada");
        } catch (error) {
          console.error("❌ Erro ao fechar conexão com banco:", error);
        }

        console.log("✅ Processo encerrado graciosamente");
        process.exit(0);
      });
    };

    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  } catch (error) {
    console.error("❌ Erro ao iniciar servidor:", error);
    process.exit(1);
  }
};

startServer();
