"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenBlacklist = exports.AuthUtils = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const SALT_ROUNDS = 10;
class AuthUtils {
    static async hashPassword(password) {
        return await bcrypt_1.default.hash(password, SALT_ROUNDS);
    }
    static async comparePassword(password, hashedPassword) {
        return await bcrypt_1.default.compare(password, hashedPassword);
    }
    static generateToken(payload) {
        return jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: '24h' });
    }
    static verifyToken(token) {
        return jsonwebtoken_1.default.verify(token, JWT_SECRET);
    }
}
exports.AuthUtils = AuthUtils;
class TokenBlacklist {
    static addToken(token) {
        this.blacklistedTokens.add(token);
    }
    static isTokenBlacklisted(token) {
        return this.blacklistedTokens.has(token);
    }
}
exports.TokenBlacklist = TokenBlacklist;
TokenBlacklist.blacklistedTokens = new Set();
//# sourceMappingURL=auth.js.map