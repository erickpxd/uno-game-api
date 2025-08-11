import { Router } from "express";
import { GameController } from "../controllers";

const router = Router();
const gameController = new GameController();

router.post("/", (req, res) => gameController.create(req, res));
router.get("/:id", (req, res) => gameController.getById(req, res));
router.put("/:id", (req, res) => gameController.update(req, res));
router.delete("/:id", (req, res) => gameController.delete(req, res));

// Novas rotas para funcionalidades do jogo UNO
router.post("/:gameId/join", gameController.joinGame);
router.post("/:gameId/start", gameController.startGame);
router.post("/:gameId/leave", gameController.leaveGame);
router.post("/:gameId/end", gameController.endGame);
router.get("/:gameId/state", gameController.getGameState);
router.get("/:gameId/players", gameController.getGamePlayers);
router.get("/:gameId/current-player", gameController.getCurrentPlayer);
router.post("/:gameId/draw-card", gameController.drawCard);
router.get("/:gameId/scores", gameController.getCurrentScores);
router.post("/:gameId/play-card", gameController.playCard);
router.get("/:gameId/players/:playerId/hand", gameController.getPlayerHand);

export default router;
