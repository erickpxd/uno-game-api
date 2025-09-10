import { Router } from "express";
import { WebSocketController } from "../controllers/websocketController";

const router = Router();
const websocketController = new WebSocketController();

// ========== WEBSOCKET INFORMATION ROUTES ==========

// Get WebSocket connection information
router.get("/info", websocketController.getConnectionInfo);

// Get WebSocket usage examples
router.get("/examples", websocketController.getUsageExamples);

// Get WebSocket room statistics (could be protected with admin middleware)
router.get("/stats", websocketController.getRoomStats);

export default router;
