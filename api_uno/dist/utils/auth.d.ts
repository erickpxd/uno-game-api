export interface TokenPayload {
    userId: string;
    username: string;
}
export declare class AuthUtils {
    static hashPassword(password: string): Promise<string>;
    static comparePassword(password: string, hashedPassword: string): Promise<boolean>;
    static generateToken(payload: TokenPayload): string;
    static verifyToken(token: string): TokenPayload;
}
export declare class TokenBlacklist {
    private static blacklistedTokens;
    static addToken(token: string): void;
    static isTokenBlacklisted(token: string): boolean;
}
//# sourceMappingURL=auth.d.ts.map