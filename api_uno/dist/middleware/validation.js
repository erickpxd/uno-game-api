"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateContentType = void 0;
const response_1 = require("../utils/response");
const validateContentType = (req, res, next) => {
    if (req.method === "POST" || req.method === "PUT") {
        if (!req.is("application/json")) {
            res
                .status(400)
                .json((0, response_1.formatResponse)(false, null, "Content-Type deve ser application/json", ["Header Content-Type inválido"]));
            return;
        }
    }
    next();
};
exports.validateContentType = validateContentType;
//# sourceMappingURL=validation.js.map