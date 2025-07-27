"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const config_1 = require("./config");
const client_1 = require("./database/client");
const startServer = async () => {
    try {
        const dbConnected = await (0, client_1.checkDatabaseConnection)();
        if (!dbConnected) {
            console.error("❌ Falha na conexão com o banco de dados");
            process.exit(1);
        }
        console.log("✅ Conexão com o banco de dados estabelecida");
        const server = app_1.default.listen(config_1.config.port, () => {
            console.log(`🚀 Servidor rodando na porta ${config_1.config.port}`);
            console.log(`📖 API disponível em: http://localhost:${config_1.config.port}`);
            console.log(`🏥 Health check: http://localhost:${config_1.config.port}/health`);
            console.log(`🌍 Ambiente: ${config_1.config.nodeEnv}`);
        });
        const gracefulShutdown = async (signal) => {
            console.log(`🔄 Recebido sinal ${signal}. Encerrando servidor...`);
            server.close(async () => {
                console.log("🔄 Servidor HTTP fechado");
                try {
                    await (0, client_1.disconnectDatabase)();
                    console.log("🔄 Conexão com banco de dados fechada");
                }
                catch (error) {
                    console.error("❌ Erro ao fechar conexão com banco:", error);
                }
                console.log("✅ Processo encerrado graciosamente");
                process.exit(0);
            });
        };
        process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
        process.on("SIGINT", () => gracefulShutdown("SIGINT"));
    }
    catch (error) {
        console.error("❌ Erro ao iniciar servidor:", error);
        process.exit(1);
    }
};
startServer();
//# sourceMappingURL=server.js.map