import { Request, Response } from "express";
import { GameService } from "../services";
import { validateGame } from "../utils/validation";
import { formatResponse } from "../utils/response";

export class GameController {
  private gameService: GameService;

  constructor() {
    this.gameService = new GameService();
  }

  // Juntar-se a um jogo existente
  public joinGame = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gameId } = req.params;
      const { playerId } = req.body;

      const result = await this.gameService.joinGame(
        `${gameId}`,
        `${playerId}`
      );

      res
        .status(200)
        .json(
          formatResponse(true, result, "Jogador adicionado ao jogo com sucesso")
        );
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json(formatResponse(false, null, "", [error.message]));
      } else {
        res
          .status(400)
          .json(
            formatResponse(false, null, "", [
              error instanceof Error
                ? error.message
                : "Erro ao juntar-se ao jogo",
            ])
          );
      }
    }
  };

  // Começar um jogo quando todos os jogadores estiverem prontos
  public startGame = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gameId } = req.params;

      const result = await this.gameService.startGame(`${gameId}`);

      res.status(200).json({
        success: true,
        message: "Jogo iniciado com sucesso",
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message:
          error instanceof Error ? error.message : "Erro ao iniciar o jogo",
        data: null,
      });
    }
  };

  // Sair de um jogo em andamento
  public leaveGame = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gameId } = req.params;
      const { playerId } = req.body;

      const result = await this.gameService.leaveGame(
        `${gameId}`,
        `${playerId}`
      );

      res.status(200).json({
        success: true,
        message: "Jogador removido do jogo com sucesso",
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message:
          error instanceof Error ? error.message : "Erro ao sair do jogo",
        data: null,
      });
    }
  };

  // Terminar um jogo
  public endGame = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gameId } = req.params;
      const { winnerId } = req.body;

      const result = await this.gameService.endGame(`${gameId}`, winnerId);

      res.status(200).json({
        success: true,
        message: "Jogo finalizado com sucesso",
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message:
          error instanceof Error ? error.message : "Erro ao finalizar o jogo",
        data: null,
      });
    }
  };

  // Obter o estado atual do jogo
  public getGameState = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gameId } = req.params;

      const gameState = await this.gameService.getGameState(`${gameId}`);

      res.status(200).json({
        success: true,
        message: "Estado do jogo obtido com sucesso",
        data: gameState,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Erro ao obter estado do jogo",
        data: null,
      });
    }
  };

  // Obter a lista de jogadores no jogo
  public getGamePlayers = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const { gameId } = req.params;

      const players = await this.gameService.getGamePlayers(`${gameId}`);

      res.status(200).json({
        success: true,
        message: "Lista de jogadores obtida com sucesso",
        data: players,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Erro ao obter lista de jogadores",
        data: null,
      });
    }
  };

  // Obter o jogador atual que deve jogar uma carta
  public getCurrentPlayer = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const { gameId } = req.params;

      const currentPlayer = await this.gameService.getCurrentPlayer(
        `${gameId}`
      );

      res.status(200).json({
        success: true,
        message: "Jogador atual obtido com sucesso",
        data: currentPlayer,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Erro ao obter jogador atual",
        data: null,
      });
    }
  };

  // Pegar uma carta do topo da pilha de descarte
  public drawCard = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gameId } = req.params;
      const { playerId } = req.body;

      const drawnCard = await this.gameService.drawCard(
        `${gameId}`,
        `${playerId}`
      );

      res.status(200).json({
        success: true,
        message: "Carta comprada com sucesso",
        data: drawnCard,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message:
          error instanceof Error ? error.message : "Erro ao comprar carta",
        data: null,
      });
    }
  };

  // Obter pontuações atuais de todos os jogadores
  public getCurrentScores = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const { gameId } = req.params;

      const scores = await this.gameService.getCurrentScores(`${gameId}`);

      res.status(200).json({
        success: true,
        message: "Pontuações atuais obtidas com sucesso",
        data: scores,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message:
          error instanceof Error ? error.message : "Erro ao obter pontuações",
        data: null,
      });
    }
  };

  // Jogar uma carta
  public playCard = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gameId } = req.params;
      const { playerId, cardId, chosenColor } = req.body;

      const result = await this.gameService.playCard(
        `${gameId}`,
        playerId,
        cardId,
        chosenColor
      );

      res.status(200).json({
        success: true,
        message: "Carta jogada com sucesso",
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : "Erro ao jogar carta",
        data: null,
      });
    }
  };

  // Obter cartas na mão do jogador
  public getPlayerHand = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gameId, playerId } = req.params;

      const hand = await this.gameService.getPlayerHand(
        `${gameId}`,
        `${playerId}`
      );

      res.status(200).json({
        success: true,
        message: "Mão do jogador obtida com sucesso",
        data: hand,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Erro ao obter mão do jogador",
        data: null,
      });
    }
  };

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = validateGame(req.body);

      if (!validation.isValid) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Dados inválidos", validation.errors)
          );
        return;
      }

      const game = await this.gameService.createGame(req.body);
      res
        .status(201)
        .json(formatResponse(true, game, "Jogo criado com sucesso"));
    } catch (error: any) {
      // Handle specific GameService errors
      if (error.message.includes("Game title is required")) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Título do jogo é obrigatório", [
              error.message,
            ])
          );
      } else if (error.message.includes("Game title too long")) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Título do jogo muito longo", [
              error.message,
            ])
          );
      } else if (error.message.includes("Invalid maxPlayers")) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Número máximo de jogadores inválido", [
              error.message,
            ])
          );
      } else {
        res
          .status(500)
          .json(
            formatResponse(false, null, "Erro interno do servidor", [
              error.message,
            ])
          );
      }
    }
  };

  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const games = await this.gameService.getAllGames();
      res.status(200).json(formatResponse(true, games, "Jogos encontrados"));
    } catch (error: any) {
      res
        .status(500)
        .json(
          formatResponse(false, null, "Erro interno do servidor", [
            error.message,
          ])
        );
    }
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const game = await this.gameService.getGameById(`${id}`);

      if (!game) {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogo não encontrado"));
        return;
      }

      res.status(200).json(formatResponse(true, game, "Jogo encontrado"));
    } catch (error: any) {
      // Handle specific GameService errors
      if (error.message.includes("Game not found")) {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogo não encontrado"));
      } else {
        res
          .status(500)
          .json(
            formatResponse(false, null, "Erro interno do servidor", [
              error.message,
            ])
          );
      }
    }
  };

  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const validation = validateGame(req.body);

      if (!validation.isValid) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Dados inválidos", validation.errors)
          );
        return;
      }

      const game = await this.gameService.updateGame(`${id}`, req.body);
      res
        .status(200)
        .json(formatResponse(true, game, "Jogo atualizado com sucesso"));
    } catch (error: any) {
      // Handle specific GameService errors
      if (error.message.includes("Game not found")) {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogo não encontrado"));
      } else if (error.code === "P2025") {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogo não encontrado"));
      } else {
        res
          .status(500)
          .json(
            formatResponse(false, null, "Erro interno do servidor", [
              error.message,
            ])
          );
      }
    }
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      await this.gameService.deleteGame(`${id}`);
      res
        .status(200)
        .json(formatResponse(true, null, "Jogo excluído com sucesso"));
    } catch (error: any) {
      // Handle specific GameService errors
      if (error.message.includes("Game not found")) {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogo não encontrado"));
      } else if (error.code === "P2025") {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogo não encontrado"));
      } else {
        res
          .status(500)
          .json(
            formatResponse(false, null, "Erro interno do servidor", [
              error.message,
            ])
          );
      }
    }
  };
}
