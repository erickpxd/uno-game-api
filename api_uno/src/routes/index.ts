// export default router;

import { Router } from "express";
import authRoutes from "./authRoutes";
import statsRoutes from "./statsRoutes";
import cardRoutes from "./cardRoutes";
import gameRoutes from "./gameRoutes";
import playerRoutes from "./playerRoutes";
import scoreRoutes from "./scoreRoutes";
import unoGameRoutes from "./unoGameRoutes";
import { PlayerController, CardController, GameController, ScoreController } from "../controllers";

const playerController = new PlayerController();
const gameController = new GameController();
const cardController = new CardController();
const scoreController = new ScoreController();

const router = Router();

// ========== ROTAS DE ESTATÍSTICAS ==========
router.use("/stats", statsRoutes);

// ========== ROTAS DE PLAYER ==========
// Rotas originais
router.get("/players", playerController.getAll);
router.post("/players", playerController.create);
router.get("/players/:id", playerController.getById);
router.put("/players/:id", playerController.update);
router.delete("/players/:id", playerController.delete);
router.use("/auth", authRoutes);
router.use("/cards", cardRoutes);
router.use("/games", gameRoutes);
router.use("/players", playerRoutes);
router.use("/scores", scoreRoutes);

// ========== NOVAS ROTAS COM RESULT MONAD ==========
// Rota para demonstrar Result Monad em ação
router.post("/players/monad", (req, res) => playerController.createWithMonad(req, res));
// Rota para demonstrar acúmulo de erros
router.post("/players/errors", (req, res) => playerController.createWithErrorAccumulation(req, res));
// Rota para demonstrar transformação de dados
router.post("/players/transform", (req, res) => playerController.createWithTransformation(req, res));

// ========== ROTAS DE GAME ==========
router.post("/games", (req, res) => gameController.create(req, res));
router.get("/games/:id", (req, res) => gameController.getById(req, res));
router.put("/games/:id", (req, res) => gameController.update(req, res));
router.delete("/games/:id", (req, res) => gameController.delete(req, res));

// Rotas específicas do jogo UNO
router.post("/games/:gameId/join", (req, res) => gameController.joinGame(req, res));
router.post("/games/:gameId/start", (req, res) => gameController.startGame(req, res));
router.post("/games/:gameId/leave", (req, res) => gameController.leaveGame(req, res));
router.post("/games/:gameId/end", (req, res) => gameController.endGame(req, res));
router.get("/games/:gameId/state", (req, res) => gameController.getGameState(req, res));
router.get("/games/:gameId/players", (req, res) => gameController.getGamePlayers(req, res));
router.get("/games/:gameId/current-player", (req, res) => gameController.getCurrentPlayer(req, res));
router.post("/games/:gameId/draw-card", (req, res) => gameController.drawCard(req, res));
router.get("/games/:gameId/scores", (req, res) => gameController.getCurrentScores(req, res));
router.post("/games/:gameId/play-card", (req, res) => gameController.playCard(req, res));
router.get("/games/:gameId/player/:playerId/hand", (req, res) => gameController.getPlayerHand(req, res));

// ========== ROTAS DO JOGO UNO ==========
router.use("/uno", unoGameRoutes);

// ========== ROTAS DE CARD ==========
router.post("/cards", (req, res) => cardController.create(req, res));
router.get("/cards/:id", (req, res) => cardController.getById(req, res));
router.put("/cards/:id", (req, res) => cardController.update(req, res));
router.delete("/cards/:id", (req, res) => cardController.delete(req, res));

// ========== ROTAS DE SCORE ==========
router.post("/scores", (req, res) => scoreController.create(req, res));
router.get("/scores/:id", (req, res) => scoreController.getById(req, res));
router.put("/scores/:id", (req, res) => scoreController.update(req, res));
router.delete("/scores/:id", (req, res) => scoreController.delete(req, res));

export default router;
