"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const client_1 = require("@prisma/client");
const auth_1 = require("../utils/auth");
const prisma = new client_1.PrismaClient();
class AuthService {
    static async registerUser(userData) {
        const { username, email, password, name = username, age = 18 } = userData;
        const existingUser = await prisma.player.findFirst({
            where: {
                OR: [
                    { username },
                    { email }
                ]
            }
        });
        if (existingUser) {
            throw new Error('User already exists');
        }
        const hashedPassword = await auth_1.AuthUtils.hashPassword(password);
        const newUser = await prisma.player.create({
            data: {
                username,
                email,
                password: hashedPassword,
                name,
                age
            }
        });
        return { message: 'User registered successfully' };
    }
    static async loginUser(loginData) {
        const { username, password } = loginData;
        const user = await prisma.player.findUnique({
            where: { username }
        });
        if (!user) {
            throw new Error('Invalid credentials');
        }
        const isPasswordValid = await auth_1.AuthUtils.comparePassword(password, user.password);
        if (!isPasswordValid) {
            throw new Error('Invalid credentials');
        }
        const token = auth_1.AuthUtils.generateToken({
            userId: user.id,
            username: user.username
        });
        return { access_token: token };
    }
    static async logoutUser(token) {
        auth_1.TokenBlacklist.addToken(token);
        return { message: 'User logged out successfully' };
    }
    static async getUserProfile(userId) {
        const user = await prisma.player.findUnique({
            where: { id: userId },
            select: {
                id: true,
                username: true,
                email: true,
                name: true,
                age: true,
                createdAt: true,
                updatedAt: true
            }
        });
        if (!user) {
            throw new Error('User not found');
        }
        return user;
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=authService.js.map