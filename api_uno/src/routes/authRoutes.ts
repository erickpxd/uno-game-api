import { Router } from "express";
import { AuthController } from "../controllers";
import { authenticateToken, extractTokenFromBody } from '../middleware/authMiddleware';

const router = Router();
const authController = new AuthController();

// 1. Register user - POST /auth/register
router.post('/register', (req, res) => authController.register(req, res));

// 2. Login user - POST /auth/login
router.post('/login', (req, res) => authController.login(req, res));

// 3. Logout user - POST /auth/logout
router.post('/logout', (req, res) => authController.logout(req, res));

// 4. Get user profile - GET /auth/profile
router.get('/profile', authenticateToken, (req, res) => authController.getProfile(req, res));

export default router;
