import { Router } from "express";
import { GameController } from "../controllers";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();
const gameController = new GameController();

// Rotas básicas de CRUD
router.get("/", authenticateToken, gameController.getAll.bind(gameController));
router.post("/", authenticateToken, gameController.create.bind(gameController));
router.get("/", authenticateToken, gameController.getAll.bind(gameController));
router.get(
  "/:id",
  authenticateToken,
  gameController.getById.bind(gameController)
);
router.put(
  "/:id",
  authenticateToken,
  gameController.update.bind(gameController)
);
router.delete(
  "/:id",
  authenticateToken,
  gameController.delete.bind(gameController)
);

// Rotas do jogo UNO
router.post(
  "/:gameId/join",
  authenticateToken,
  gameController.joinGame.bind(gameController)
);
router.post(
  "/:gameId/start",
  authenticateToken,
  gameController.startGame.bind(gameController)
);
router.post(
  "/:gameId/leave",
  authenticateToken,
  gameController.leaveGame.bind(gameController)
);
router.post(
  "/:gameId/end",
  authenticateToken,
  gameController.endGame.bind(gameController)
);
router.get(
  "/:gameId/state",
  authenticateToken,
  gameController.getGameState.bind(gameController)
);
router.get(
  "/:gameId/players",
  authenticateToken,
  gameController.getGamePlayers.bind(gameController)
);
router.get(
  "/:gameId/current-player",
  authenticateToken,
  gameController.getCurrentPlayer.bind(gameController)
);
router.post(
  "/:gameId/draw-card",
  authenticateToken,
  gameController.drawCard.bind(gameController)
);
router.get(
  "/:gameId/scores",
  authenticateToken,
  gameController.getCurrentScores.bind(gameController)
);
router.post(
  "/:gameId/play-card",
  authenticateToken,
  gameController.playCard.bind(gameController)
);
router.get(
  "/:gameId/players/:playerId/hand",
  authenticateToken,
  gameController.getPlayerHand.bind(gameController)
);

export default router;
