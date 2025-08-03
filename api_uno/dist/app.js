"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const routes_1 = __importDefault(require("./routes"));
const middleware_1 = require("./middleware");
const response_1 = require("./utils/response");
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use((0, morgan_1.default)("combined"));
app.use(middleware_1.requestLogger);
app.use(express_1.default.json({ limit: "10mb" }));
app.use(express_1.default.urlencoded({ extended: true }));
app.use(middleware_1.validateContentType);
app.get("/health", (req, res) => {
    res.json((0, response_1.formatResponse)(true, { status: "OK", timestamp: new Date().toISOString() }, "Servidor funcionando"));
});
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
app.use("/api", routes_1.default);
app.use(middleware_1.notFoundHandler);
app.use(middleware_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map