"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestLogger = void 0;
const requestLogger = (req, res, next) => {
    const timestamp = new Date().toISOString();
    const method = req.method;
    const url = req.url;
    const userAgent = req.get("User-Agent") || "";
    console.log(`[${timestamp}] ${method} ${url} - ${userAgent}`);
    next();
};
exports.requestLogger = requestLogger;
//# sourceMappingURL=logger.js.map