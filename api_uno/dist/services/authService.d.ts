export interface RegisterUserData {
    username: string;
    email: string;
    password: string;
    name?: string;
    age?: number;
}
export interface LoginData {
    username: string;
    password: string;
}
export declare class AuthService {
    static registerUser(userData: RegisterUserData): Promise<{
        message: string;
    }>;
    static loginUser(loginData: LoginData): Promise<{
        access_token: string;
    }>;
    static logoutUser(token: string): Promise<{
        message: string;
    }>;
    static getUserProfile(userId: string): Promise<{
        username: string;
        email: string;
        name: string;
        age: number;
        id: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
//# sourceMappingURL=authService.d.ts.map