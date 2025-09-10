// export default router;

import { Router } from "express";
import authRoutes from "./authRoutes";
import statsRoutes from "./statsRoutes";
import cardRoutes from "./cardRoutes";
import gameRoutes from "./gameRoutes";
import playerRoutes from "./playerRoutes";
import scoreRoutes from "./scoreRoutes";
import unoGameRoutes from "./unoGameRoutes";
import websocketRoutes from "./websocketRoutes";
import cacheAdminRoutes from "./cache-admin-routes";
import {
  PlayerController,
  CardController,
  GameController,
  ScoreController,
} from "../controllers";
import { authenticateToken } from "../middleware/authMiddleware";

const playerController = new PlayerController();
const gameController = new GameController();
const cardController = new CardController();
const scoreController = new ScoreController();

const router = Router();

// ========== ROTAS DE ESTATÍSTICAS ==========
router.use("/stats", statsRoutes);

// ========== ROTAS DE WEBSOCKET ==========
router.use("/websocket", websocketRoutes);

// ========== ROTAS DE ADMINISTRAÇÃO DE CACHE ==========
router.use("/cache", cacheAdminRoutes);

// ========== ROTAS DE PLAYER ==========
// Rotas originais (protegidas com autenticação)
router.get("/players", authenticateToken, playerController.getAll);
router.post("/players", authenticateToken, playerController.create);
router.get("/players/:id", authenticateToken, playerController.getById);
router.put("/players/:id", authenticateToken, playerController.update);
router.delete("/players/:id", authenticateToken, playerController.delete);
router.use("/auth", authRoutes);
router.use("/cards", cardRoutes);
router.use("/games", gameRoutes);
router.use("/players", playerRoutes);
router.use("/scores", scoreRoutes);

// ========== NOVAS ROTAS COM RESULT MONAD ==========
// Rota para demonstrar Result Monad em ação
router.post("/players/monad", (req, res) =>
  playerController.createWithMonad(req, res)
);
// Rota para demonstrar acúmulo de erros
router.post("/players/errors", (req, res) =>
  playerController.createWithErrorAccumulation(req, res)
);
// Rota para demonstrar transformação de dados
router.post("/players/transform", (req, res) =>
  playerController.createWithTransformation(req, res)
);

// ========== ROTAS DE GAME ==========
router.post("/games", authenticateToken, (req, res) =>
  gameController.create(req, res)
);
router.get("/games/:id", authenticateToken, (req, res) =>
  gameController.getById(req, res)
);
router.put("/games/:id", authenticateToken, (req, res) =>
  gameController.update(req, res)
);
router.delete("/games/:id", authenticateToken, (req, res) =>
  gameController.delete(req, res)
);

// Rotas específicas do jogo UNO (protegidas)
router.post("/games/:gameId/join", authenticateToken, (req, res) =>
  gameController.joinGame(req, res)
);
router.post("/games/:gameId/start", authenticateToken, (req, res) =>
  gameController.startGame(req, res)
);
router.post("/games/:gameId/leave", authenticateToken, (req, res) =>
  gameController.leaveGame(req, res)
);
router.post("/games/:gameId/end", authenticateToken, (req, res) =>
  gameController.endGame(req, res)
);
router.get("/games/:gameId/state", authenticateToken, (req, res) =>
  gameController.getGameState(req, res)
);
router.get("/games/:gameId/players", authenticateToken, (req, res) =>
  gameController.getGamePlayers(req, res)
);
router.get("/games/:gameId/current-player", authenticateToken, (req, res) =>
  gameController.getCurrentPlayer(req, res)
);
router.post("/games/:gameId/draw-card", authenticateToken, (req, res) =>
  gameController.drawCard(req, res)
);
router.get("/games/:gameId/scores", authenticateToken, (req, res) =>
  gameController.getCurrentScores(req, res)
);
router.post("/games/:gameId/play-card", authenticateToken, (req, res) =>
  gameController.playCard(req, res)
);
router.get(
  "/games/:gameId/player/:playerId/hand",
  authenticateToken,
  (req, res) => gameController.getPlayerHand(req, res)
);

// ========== ROTAS DO JOGO UNO ==========
router.use("/uno", unoGameRoutes);

// ========== ROTAS DE CARD ==========
router.post("/cards", authenticateToken, (req, res) =>
  cardController.create(req, res)
);
router.get("/cards/:id", authenticateToken, (req, res) =>
  cardController.getById(req, res)
);
router.put("/cards/:id", authenticateToken, (req, res) =>
  cardController.update(req, res)
);
router.delete("/cards/:id", authenticateToken, (req, res) =>
  cardController.delete(req, res)
);

// ========== ROTAS DE SCORE ==========
router.post("/scores", authenticateToken, (req, res) =>
  scoreController.create(req, res)
);
router.get("/scores/:id", authenticateToken, (req, res) =>
  scoreController.getById(req, res)
);
router.put("/scores/:id", authenticateToken, (req, res) =>
  scoreController.update(req, res)
);
router.delete("/scores/:id", authenticateToken, (req, res) =>
  scoreController.delete(req, res)
);

export default router;
