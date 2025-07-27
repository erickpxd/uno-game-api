import { Request, Response } from "express";
import { GameService } from "../services";
import { validateGame } from "../utils/validation";
import { formatResponse } from "../utils/response";

export class GameController {
  private gameService: GameService;

  constructor() {
    this.gameService = new GameService();
  }

  async create(req: Request, res: Response): Promise<void> {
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
      res
        .status(500)
        .json(
          formatResponse(false, null, "Erro interno do servidor", [
            error.message,
          ])
        );
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const game = await this.gameService.getGameById(`${id}`);

      if (!game) {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogo não encontrado"));
        return;
      }

      res.json(formatResponse(true, game, "Jogo encontrado"));
    } catch (error: any) {
      res
        .status(500)
        .json(
          formatResponse(false, null, "Erro interno do servidor", [
            error.message,
          ])
        );
    }
  }

  async update(req: Request, res: Response): Promise<void> {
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
      res.json(formatResponse(true, game, "Jogo atualizado com sucesso"));
    } catch (error: any) {
      if (error.code === "P2025") {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogo não encontrado"));
        return;
      }
      res
        .status(500)
        .json(
          formatResponse(false, null, "Erro interno do servidor", [
            error.message,
          ])
        );
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.gameService.deleteGame(`${id}`);
      res.json(formatResponse(true, null, "Jogo excluído com sucesso"));
    } catch (error: any) {
      if (error.code === "P2025") {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogo não encontrado"));
        return;
      }
      res
        .status(500)
        .json(
          formatResponse(false, null, "Erro interno do servidor", [
            error.message,
          ])
        );
    }
  }
}
