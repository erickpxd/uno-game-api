import { Request, Response } from "express";
import { UnoGameService } from "../services/unoGameService";
import { formatResponse } from "../utils/response";

export class UnoGameController {
  /**
   * 1. Distribuir cartas aos jogadores
   */
  async dealCards(req: Request, res: Response): Promise<void> {
    try {
      const { gameId } = req.params;
      const { players, cardsPerPlayer } = req.body;

      if (!gameId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "gameId é obrigatório"
          ])
        );
        return;
      }

      if (!players || !Array.isArray(players) || !cardsPerPlayer) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "players deve ser um array e cardsPerPlayer é obrigatório"
          ])
        );
        return;
      }

      const result = await UnoGameService.dealCards(gameId, { players, cardsPerPlayer });
      
      res.status(200).json(
        formatResponse(true, result, "Cartas distribuídas com sucesso")
      );
    } catch (error: any) {
      res.status(500).json(
        formatResponse(false, null, "Erro ao distribuir cartas", [error.message])
      );
    }
  }

  /**
   * 2. Jogar uma carta
   */
  async playCard(req: Request, res: Response): Promise<void> {
    try {
      const { gameId } = req.params;
      const { player, cardPlayed } = req.body;

      if (!gameId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "gameId é obrigatório"
          ])
        );
        return;
      }

      if (!player || !cardPlayed) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "player e cardPlayed são obrigatórios"
          ])
        );
        return;
      }

      const result = await UnoGameService.playCard(gameId, { player, cardPlayed });
      
      if (result.success) {
        res.status(200).json(
          formatResponse(true, result, "Carta jogada com sucesso")
        );
      } else {
        res.status(400).json(
          formatResponse(false, null, "Carta inválida", [result.message])
        );
      }
    } catch (error: any) {
      res.status(500).json(
        formatResponse(false, null, "Erro ao jogar carta", [error.message])
      );
    }
  }

  /**
   * 3. Comprar carta
   */
  async drawCard(req: Request, res: Response): Promise<void> {
    try {
      const { gameId } = req.params;
      const { player } = req.body;

      if (!gameId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "gameId é obrigatório"
          ])
        );
        return;
      }

      if (!player) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", ["player é obrigatório"])
        );
        return;
      }

      const result = await UnoGameService.drawCard(gameId, player);
      
      res.status(200).json(
        formatResponse(true, result, "Carta comprada com sucesso")
      );
    } catch (error: any) {
      res.status(500).json(
        formatResponse(false, null, "Erro ao comprar carta", [error.message])
      );
    }
  }

  /**
   * 4. Dizer UNO
   */
  async sayUno(req: Request, res: Response): Promise<void> {
    try {
      const { gameId } = req.params;
      const { player, action } = req.body;

      if (!gameId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "gameId é obrigatório"
          ])
        );
        return;
      }

      if (!player || !action) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "player e action são obrigatórios"
          ])
        );
        return;
      }

      const result = await UnoGameService.sayUno(gameId, { player, action });
      
      res.status(200).json(
        formatResponse(true, result, "UNO dito com sucesso")
      );
    } catch (error: any) {
      res.status(500).json(
        formatResponse(false, null, "Erro ao dizer UNO", [error.message])
      );
    }
  }

  /**
   * 5. Desafiar jogador
   */
  async challengePlayer(req: Request, res: Response): Promise<void> {
    try {
      const { gameId } = req.params;
      const { challenger, challengedPlayer } = req.body;

      if (!gameId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "gameId é obrigatório"
          ])
        );
        return;
      }

      if (!challenger || !challengedPlayer) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "challenger e challengedPlayer são obrigatórios"
          ])
        );
        return;
      }

      const result = await UnoGameService.challengePlayer(gameId, { challenger, challengedPlayer });
      
      if (result.success) {
        res.status(200).json(
          formatResponse(true, result, "Desafio realizado com sucesso")
        );
      } else {
        res.status(400).json(
          formatResponse(false, null, "Desafio falhou", [result.message])
        );
      }
    } catch (error: any) {
      res.status(500).json(
        formatResponse(false, null, "Erro ao desafiar jogador", [error.message])
      );
    }
  }

  /**
   * 6. Finalizar turno
   */
  async endPlayerTurn(req: Request, res: Response): Promise<void> {
    try {
      const { gameId } = req.params;
      const { player } = req.body;

      if (!gameId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "gameId é obrigatório"
          ])
        );
        return;
      }

      if (!player) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", ["player é obrigatório"])
        );
        return;
      }

      const result = await UnoGameService.endPlayerTurn(gameId, player);
      
      res.status(200).json(
        formatResponse(true, result, "Turno finalizado com sucesso")
      );
    } catch (error: any) {
      res.status(500).json(
        formatResponse(false, null, "Erro ao finalizar turno", [error.message])
      );
    }
  }

  /**
   * 7. Verificar fim do jogo
   */
  async checkGameEnd(req: Request, res: Response): Promise<void> {
    try {
      const { gameId } = req.params;

      if (!gameId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "gameId é obrigatório"
          ])
        );
        return;
      }

      const result = await UnoGameService.checkGameEnd(gameId);
      
      if (result) {
        res.status(200).json(
          formatResponse(true, result, "Jogo finalizado")
        );
      } else {
        res.status(200).json(
          formatResponse(true, { status: "ongoing" }, "Jogo em andamento")
        );
      }
    } catch (error: any) {
      res.status(500).json(
        formatResponse(false, null, "Erro ao verificar fim do jogo", [error.message])
      );
    }
  }

  /**
   * 8. Obter status do jogo
   */
  async getGameStatus(req: Request, res: Response): Promise<void> {
    try {
      const { gameId } = req.params;

      if (!gameId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "gameId é obrigatório"
          ])
        );
        return;
      }

      const result = await UnoGameService.getGameStatus(gameId);
      
      res.status(200).json(
        formatResponse(true, result, "Status do jogo obtido com sucesso")
      );
    } catch (error: any) {
      res.status(500).json(
        formatResponse(false, null, "Erro ao obter status do jogo", [error.message])
      );
    }
  }

  /**
   * 9. Ver cartas do jogador
   */
  async getPlayerHand(req: Request, res: Response): Promise<void> {
    try {
      const { gameId, playerId } = req.params;

      if (!gameId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "gameId é obrigatório"
          ])
        );
        return;
      }

      if (!playerId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "playerId é obrigatório"
          ])
        );
        return;
      }

      const result = await UnoGameService.getPlayerHand(gameId, playerId);
      
      res.status(200).json(
        formatResponse(true, result, "Mão do jogador obtida com sucesso")
      );
    } catch (error: any) {
      res.status(500).json(
        formatResponse(false, null, "Erro ao obter mão do jogador", [error.message])
      );
    }
  }

  /**
   * 10. Obter histórico do jogo
   */
  async getGameHistory(req: Request, res: Response): Promise<void> {
    try {
      const { gameId } = req.params;

      if (!gameId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "gameId é obrigatório"
          ])
        );
        return;
      }

      const result = await UnoGameService.getGameHistory(gameId);
      
      res.status(200).json(
        formatResponse(true, result, "Histórico do jogo obtido com sucesso")
      );
    } catch (error: any) {
      res.status(500).json(
        formatResponse(false, null, "Erro ao obter histórico do jogo", [error.message])
      );
    }
  }

  /**
   * 11. Obter pontuações atuais
   */
  async getCurrentScores(req: Request, res: Response): Promise<void> {
    try {
      const { gameId } = req.params;

      if (!gameId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "gameId é obrigatório"
          ])
        );
        return;
      }

      const result = await UnoGameService.getCurrentScores(gameId);
      
      res.status(200).json(
        formatResponse(true, result, "Pontuações obtidas com sucesso")
      );
    } catch (error: any) {
      res.status(500).json(
        formatResponse(false, null, "Erro ao obter pontuações", [error.message])
      );
    }
  }

  /**
   * 12. Ação combinada: jogar carta ou comprar carta
   */
  async playerAction(req: Request, res: Response): Promise<void> {
    try {
      const { gameId } = req.params;
      const { player, action, card } = req.body;

      if (!gameId) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "gameId é obrigatório"
          ])
        );
        return;
      }

      if (!player || !action) {
        res.status(400).json(
          formatResponse(false, null, "Dados inválidos", [
            "player e action são obrigatórios"
          ])
        );
        return;
      }

      let result: any;

      if (action === "play-card") {
        if (!card) {
          res.status(400).json(
            formatResponse(false, null, "Dados inválidos", ["card é obrigatório para jogar"])
          );
          return;
        }
        result = await UnoGameService.playCard(gameId, { player, cardPlayed: card });
      } else if (action === "draw-card") {
        result = await UnoGameService.drawCard(gameId, player);
      } else {
        res.status(400).json(
          formatResponse(false, null, "Ação inválida", ["action deve ser 'play-card' ou 'draw-card'"])
        );
        return;
      }

      if (result.success !== false) {
        // Finalizar turno automaticamente
        await UnoGameService.endPlayerTurn(gameId, player);
        
        res.status(200).json(
          formatResponse(true, { ...result, turnEnded: true }, "Ação realizada e turno finalizado")
        );
      } else {
        res.status(400).json(
          formatResponse(false, null, "Ação falhou", [result.message])
        );
      }
    } catch (error: any) {
      res.status(500).json(
        formatResponse(false, null, "Erro ao executar ação", [error.message])
      );
    }
  }

  /**
   * Entrar em um jogo (usuário autenticado)
   */
  static async joinGame(req: Request, res: Response): Promise<void> {
    try {
      const { gameId } = req.params;
      const { playerName } = req.body;
      
      if (!gameId) {
        res.status(400).json({
          success: false,
          data: null,
          message: "ID do jogo é obrigatório",
          errors: ["gameId is required"]
        });
        return;
      }

      if (!playerName) {
        res.status(400).json({
          success: false,
          data: null,
          message: "Nome do jogador é obrigatório",
          errors: ["playerName is required"]
        });
        return;
      }

      // Extrair userId do token JWT (assumindo que está no req.user)
      const userId = (req as any).user?.userId;
      if (!userId) {
        res.status(401).json({
          success: false,
          data: null,
          message: "Usuário não autenticado",
          errors: ["User not authenticated"]
        });
        return;
      }

      const result = await UnoGameService.joinGame(gameId, userId, playerName);
      
      res.status(200).json({
        success: true,
        data: result,
        message: "Jogador entrou no jogo com sucesso",
        errors: []
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({
        success: false,
        data: null,
        message: "Erro ao entrar no jogo",
        errors: [errorMessage]
      });
    }
  }
}
