"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFoundHandler = void 0;
const response_1 = require("../utils/response");
const notFoundHandler = (req, res) => {
    res
        .status(404)
        .json((0, response_1.formatResponse)(false, null, `Rota ${req.method} ${req.path} não encontrada`, ["A rota solicitada não existe"]));
};
exports.notFoundHandler = notFoundHandler;
//# sourceMappingURL=notFound.js.map