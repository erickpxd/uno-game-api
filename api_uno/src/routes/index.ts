import { Router } from "express";
import {
  PlayerController,
  GameController,
  CardController,
  ScoreController,
} from "../controllers";
import authRoutes from "./authRoutes";
import unoGameRoutes from "./unoGameRoutes";

const router = Router();

// Instâncias dos controllers
const playerController = new PlayerController();
const gameController = new GameController();
const cardController = new CardController();
const scoreController = new ScoreController();

// ========== ROTAS DE AUTENTICAÇÃO ==========
router.use("/auth", authRoutes);

// ========== ROTAS DE PLAYER ==========
// Rotas originais
router.get("/players", (req, res) => playerController.getAll(req, res));
router.post("/players", (req, res) => playerController.create(req, res));
router.get("/players/:id", (req, res) => playerController.getById(req, res));
router.put("/players/:id", (req, res) => playerController.update(req, res));
router.delete("/players/:id", (req, res) => playerController.delete(req, res));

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
