"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractTokenFromBody = exports.authenticateToken = void 0;
const auth_1 = require("../utils/auth");
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        res.status(401).json({ error: 'Access token required' });
        return;
    }
    if (auth_1.TokenBlacklist.isTokenBlacklisted(token)) {
        res.status(401).json({ error: 'Token has been invalidated' });
        return;
    }
    try {
        const decoded = auth_1.AuthUtils.verifyToken(token);
        req.user = decoded;
        next();
    }
    catch (error) {
        res.status(403).json({ error: 'Invalid or expired token' });
        return;
    }
};
exports.authenticateToken = authenticateToken;
const extractTokenFromBody = (req, res, next) => {
    if (req.body.access_token) {
        req.headers.authorization = `Bearer ${req.body.access_token}`;
    }
    next();
};
exports.extractTokenFromBody = extractTokenFromBody;
//# sourceMappingURL=authMiddleware.js.map