import { Router } from "express";
import { UnoGameController } from "../controllers/unoGameController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();
const unoGameController = new UnoGameController();

// ========== ROTAS DO JOGO UNO ==========

// 0. Entrar em um jogo (requer autenticação)
router.post("/:gameId/join", authenticateToken, (req, res) => UnoGameController.joinGame(req, res));

// 1. Distribuir cartas aos jogadores
router.post("/:gameId/deal-cards", (req, res) => unoGameController.dealCards(req, res));

// 2. Jogar uma carta
router.put("/:gameId/play-card", (req, res) => unoGameController.playCard(req, res));

// 3. Comprar carta
router.post("/:gameId/draw-card", (req, res) => unoGameController.drawCard(req, res));

// 4. Dizer UNO
router.patch("/:gameId/say-uno", (req, res) => unoGameController.sayUno(req, res));

// 5. Desafiar jogador
router.post("/:gameId/challenge", (req, res) => unoGameController.challengePlayer(req, res));

// 6. Finalizar turno
router.put("/:gameId/end-turn", (req, res) => unoGameController.endPlayerTurn(req, res));

// 7. Verificar fim do jogo
router.get("/:gameId/check-end", (req, res) => unoGameController.checkGameEnd(req, res));

// 8. Obter status do jogo
router.get("/:gameId/status", (req, res) => unoGameController.getGameStatus(req, res));

// 9. Ver cartas do jogador
router.get("/:gameId/player/:playerId/hand", (req, res) => unoGameController.getPlayerHand(req, res));

// 10. Obter histórico do jogo
router.get("/:gameId/player/:playerId/history", (req, res) => unoGameController.getGameHistory(req, res));

// 11. Obter pontuações atuais
router.get("/:gameId/scores", (req, res) => unoGameController.getCurrentScores(req, res));

// 12. Ação combinada: jogar carta ou comprar carta (finaliza turno automaticamente)
router.put("/:gameId/player-action", (req, res) => unoGameController.playerAction(req, res));

export default router;
