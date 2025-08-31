import { Router } from "express";
import {
  PlayerController,
  GameController,
  CardController,
  ScoreController,
} from "../controllers";
import authRoutes from "./authRoutes";
import statsRoutes from "./statsRoutes";

const router = Router();

// Instâncias dos controllers
const playerController = new PlayerController();
const gameController = new GameController();
const cardController = new CardController();
const scoreController = new ScoreController();

// ========== ROTAS DE AUTENTICAÇÃO ==========
router.use("/auth", authRoutes);

// ========== ROTAS DE ESTATÍSTICAS ==========
router.use("/stats", statsRoutes);

// ========== ROTAS DE PLAYER ==========
// Rotas originais
router.get("/players", playerController.getAll);
router.post("/players", playerController.create);
router.get("/players/:id", playerController.getById);
router.put("/players/:id", playerController.update);
router.delete("/players/:id", playerController.delete);

// ========== NOVAS ROTAS COM RESULT MONAD ==========
// Rota para demonstrar Result Monad em ação
router.post("/players/monad", playerController.createWithMonad);
// Rota para demonstrar acúmulo de erros
router.post("/players/errors", playerController.createWithErrorAccumulation);
// Rota para demonstrar transformação de dados
router.post("/players/transform", playerController.createWithTransformation);

// ========== ROTAS DE GAME ==========
router.post("/games", gameController.create);
router.get("/games/:id", gameController.getById);
router.put("/games/:id", gameController.update);
router.delete("/games/:id", gameController.delete);

// Rotas específicas do jogo UNO
router.post("/games/:gameId/join", gameController.joinGame);
router.post("/games/:gameId/start", gameController.startGame);
router.post("/games/:gameId/leave", gameController.leaveGame);
router.post("/games/:gameId/end", gameController.endGame);
router.get("/games/:gameId/state", gameController.getGameState);
router.get("/games/:gameId/players", gameController.getGamePlayers);
router.get("/games/:gameId/current-player", gameController.getCurrentPlayer);
router.post("/games/:gameId/draw-card", gameController.drawCard);
router.get("/games/:gameId/scores", gameController.getCurrentScores);
router.post("/games/:gameId/play-card", gameController.playCard);
router.get("/games/:gameId/player/:playerId/hand", gameController.getPlayerHand);

// ========== ROTAS DE CARD ==========
router.post("/cards", cardController.create);
router.get("/cards/:id", cardController.getById);
router.put("/cards/:id", cardController.update);
router.delete("/cards/:id", cardController.delete);

// ========== ROTAS DE SCORE ==========
router.post("/scores", scoreController.create);
router.get("/scores/:id", scoreController.getById);
router.put("/scores/:id", scoreController.update);
router.delete("/scores/:id", scoreController.delete);

export default router;
