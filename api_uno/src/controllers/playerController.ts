import { Request, Response } from "express";
import { PlayerService } from "../services";
import { validatePlayer } from "../utils/validation";
import { formatResponse } from "../utils/response";

export class PlayerController {
  private playerService: PlayerService;

  constructor() {
    this.playerService = new PlayerService();
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const validation = validatePlayer(req.body);

      if (!validation.isValid) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Dados inválidos", validation.errors)
          );
        return;
      }

      const player = await this.playerService.createPlayer(req.body);
      res
        .status(201)
        .json(formatResponse(true, player, "Jogador criado com sucesso"));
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
      const player = await this.playerService.getPlayerById(`${id}`);

      if (!player) {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogador não encontrado"));
        return;
      }

      res.json(formatResponse(true, player, "Jogador encontrado"));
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
      const validation = validatePlayer(req.body);

      if (!validation.isValid) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Dados inválidos", validation.errors)
          );
        return;
      }

      const player = await this.playerService.updatePlayer(`${id}`, req.body);
      res.json(formatResponse(true, player, "Jogador atualizado com sucesso"));
    } catch (error: any) {
      if (error.code === "P2025") {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogador não encontrado"));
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
      await this.playerService.deletePlayer(`${id}`);
      res.json(formatResponse(true, null, "Jogador excluído com sucesso"));
    } catch (error: any) {
      if (error.code === "P2025") {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogador não encontrado"));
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
