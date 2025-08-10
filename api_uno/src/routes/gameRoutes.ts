import { Router } from "express";
import { GameController } from "../controllers";

const router = Router();
const gameController = new GameController();

router.post("/", (req, res) => gameController.create(req, res));
router.get("/:id", (req, res) => gameController.getById(req, res));
router.put("/:id", (req, res) => gameController.update(req, res));
router.delete("/:id", (req, res) => gameController.delete(req, res));

// Novas rotas para funcionalidades do jogo UNO
router.post("/:id/join", gameController.joinGame);
router.post("/:id/start", gameController.startGame);
router.post("/:id/leave", gameController.leaveGame);
router.post("/:id/end", gameController.endGame);
router.get("/:id/state", gameController.getGameState);
router.get("/:id/players", gameController.getGamePlayers);
router.get("/:id/current-player", gameController.getCurrentPlayer);
router.post("/:id/draw-card", gameController.drawCard);
router.get("/:id/scores", gameController.getCurrentScores);
router.post("/:id/play-card", gameController.playCard);
router.get("/:id/players/:playerId/hand", gameController.getPlayerHand);

export default router;
