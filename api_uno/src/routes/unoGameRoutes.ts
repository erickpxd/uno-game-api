import { Router } from "express";
import { UnoGameController } from "../controllers/unoGameController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();
const unoGameController = new UnoGameController();

// ========== ROTAS DO JOGO UNO ==========

// 0. Entrar em um jogo (requer autenticação)
router.post("/:gameId/join", authenticateToken, (req, res) =>
  UnoGameController.joinGame(req, res)
);

// 1. Distribuir cartas aos jogadores (protegido)
router.post("/:gameId/deal-cards", authenticateToken, (req, res) =>
  unoGameController.dealCards(req, res)
);

// 2. Jogar uma carta (protegido)
router.put("/:gameId/play-card", authenticateToken, (req, res) =>
  unoGameController.playCard(req, res)
);
router.post("/:gameId/play-card", authenticateToken, (req, res) =>
  unoGameController.playCard(req, res)
);

// 3. Comprar carta (protegido)
router.post("/:gameId/draw-card", authenticateToken, (req, res) =>
  unoGameController.drawCard(req, res)
);

// 4. Dizer UNO (protegido)
router.patch("/:gameId/say-uno", authenticateToken, (req, res) =>
  unoGameController.sayUno(req, res)
);
router.post("/:gameId/call-uno", authenticateToken, (req, res) =>
  unoGameController.sayUno(req, res)
);

// 5. Desafiar jogador (protegido)
router.post("/:gameId/challenge", authenticateToken, (req, res) =>
  unoGameController.challengePlayer(req, res)
);

// 6. Finalizar turno (protegido)
router.put("/:gameId/end-turn", authenticateToken, (req, res) =>
  unoGameController.endPlayerTurn(req, res)
);

// 7. Verificar fim do jogo (protegido)
router.get("/:gameId/check-end", authenticateToken, (req, res) =>
  unoGameController.checkGameEnd(req, res)
);

// 8. Obter status do jogo (protegido)
router.get("/:gameId/status", authenticateToken, (req, res) =>
  unoGameController.getGameStatus(req, res)
);

// 8b. Obter estado do jogo (alias para status)
router.get("/:gameId/game-state", authenticateToken, (req, res) =>
  unoGameController.getGameStatus(req, res)
);

// 9. Ver cartas do jogador (protegido)
router.get("/:gameId/player/:playerId/hand", authenticateToken, (req, res) =>
  unoGameController.getPlayerHand(req, res)
);

// 10. Obter histórico do jogo (protegido)
router.get("/:gameId/player/:playerId/history", authenticateToken, (req, res) =>
  unoGameController.getGameHistory(req, res)
);

// 11. Obter pontuações atuais (protegido)
router.get("/:gameId/scores", authenticateToken, (req, res) =>
  unoGameController.getCurrentScores(req, res)
);

// 12. Ação combinada: jogar carta ou comprar carta (finaliza turno automaticamente) (protegido)
router.put("/:gameId/player-action", authenticateToken, (req, res) =>
  unoGameController.playerAction(req, res)
);

export default router;
