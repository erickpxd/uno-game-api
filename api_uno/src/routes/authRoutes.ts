import { Router } from "express";
import { AuthController } from "../controllers";
import { authenticateToken } from '../middleware/authMiddleware';
import { MemoizationMiddleware } from "../middleware/memoization";
import { UNOCacheConfig } from "../middleware/uno-cache-config";

const router = Router();
const authController = new AuthController();

// 1. Register user - POST /auth/register
router.post("/register", authController.register.bind(authController));

// 2. Login user - POST /auth/login
router.post("/login", authController.login.bind(authController));

// 3. Logout user - POST /auth/logout
router.post("/logout", authController.logout.bind(authController));

// 4. Get user profile - GET /auth/profile
router.get(
  "/profile",
  authenticateToken,
  authController.getProfile.bind(authController)
);
const defaultCache = new MemoizationMiddleware(UNOCacheConfig.getDefaultConfig());
router.get('/profile', defaultCache.middleware, authenticateToken, (req, res) => authController.getProfile(req, res));

export default router;
