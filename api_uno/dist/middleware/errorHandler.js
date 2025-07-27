"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const response_1 = require("../utils/response");
const errorHandler = (err, req, res, next) => {
    console.error("Erro não tratado:", err);
    if (err.message.includes("P2002")) {
        res
            .status(409)
            .json((0, response_1.formatResponse)(false, null, "Conflito: dados duplicados", [err.message]));
        return;
    }
    if (err.message.includes("P2025")) {
        res
            .status(404)
            .json((0, response_1.formatResponse)(false, null, "Recurso não encontrado", [err.message]));
        return;
    }
    res
        .status(500)
        .json((0, response_1.formatResponse)(false, null, "Erro interno do servidor", [err.message]));
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=errorHandler.js.map