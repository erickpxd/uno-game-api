"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const authService_1 = require("../services/authService");
class AuthController {
    async register(req, res) {
        try {
            const { username, email, password } = req.body;
            if (!username || !email || !password) {
                return res.status(400).json({ error: 'Username, email, and password are required' });
            }
            const result = await authService_1.AuthService.registerUser({
                username,
                email,
                password
            });
            return res.status(201).json(result);
        }
        catch (error) {
            if (error.message === 'User already exists') {
                return res.status(409).json({ error: 'User already exists' });
            }
            console.error('Registration error:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
    async login(req, res) {
        try {
            const { username, password } = req.body;
            if (!username || !password) {
                return res.status(400).json({ error: 'Username and password are required' });
            }
            const result = await authService_1.AuthService.loginUser({ username, password });
            return res.status(200).json(result);
        }
        catch (error) {
            if (error.message === 'Invalid credentials') {
                return res.status(401).json({ error: 'Invalid credentials' });
            }
            console.error('Login error:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
    async logout(req, res) {
        try {
            const authHeader = req.headers.authorization;
            const token = authHeader && authHeader.split(' ')[1];
            if (!token) {
                return res.status(401).json({ error: 'Access token is required' });
            }
            const result = await authService_1.AuthService.logoutUser(token);
            return res.status(200).json(result);
        }
        catch (error) {
            console.error('Logout error:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
    async getProfile(req, res) {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'User not authenticated' });
            }
            const userProfile = await authService_1.AuthService.getUserProfile(req.user.userId);
            return res.status(200).json(userProfile);
        }
        catch (error) {
            if (error.message === 'User not found') {
                return res.status(404).json({ error: 'User not found' });
            }
            console.error('Get profile error:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
}
exports.AuthController = AuthController;
//# sourceMappingURL=authController.js.map