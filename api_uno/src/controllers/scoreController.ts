import { Request, Response } from "express";
import { ScoreService } from "../services";
import { validateScore } from "../utils/validation";
import { formatResponse } from "../utils/response";

export class ScoreController {
  private scoreService: ScoreService;

  constructor() {
    this.scoreService = new ScoreService();
  }

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = validateScore(req.body);

      if (!validation.isValid) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Dados inválidos", validation.errors)
          );
        return;
      }

      const score = await this.scoreService.createScore(req.body);
      res
        .status(201)
        .json(formatResponse(true, score, "Pontuação criada com sucesso"));
    } catch (error: any) {
      if (error.message.includes("não existe")) {
        res
          .status(400)
          .json(formatResponse(false, null, error.message, [error.message]));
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
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const score = await this.scoreService.getScoreById(`${id}`);

      if (!score) {
        res
          .status(404)
          .json(formatResponse(false, null, "Pontuação não encontrada"));
        return;
      }

      res.status(200).json(formatResponse(true, score, "Pontuação encontrada"));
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

  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const validation = validateScore(req.body);

      if (!validation.isValid) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Dados inválidos", validation.errors)
          );
        return;
      }

      const score = await this.scoreService.updateScore(`${id}`, req.body);
      res.status(200).json(formatResponse(true, score, "Pontuação atualizada com sucesso"));
    } catch (error: any) {
      if (error.code === "P2025") {
        res
          .status(404)
          .json(formatResponse(false, null, "Pontuação não encontrada"));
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
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      await this.scoreService.deleteScore(`${id}`);
      res.status(200).json(formatResponse(true, null, "Pontuação excluída com sucesso"));
    } catch (error: any) {
      if (error.code === "P2025") {
        res
          .status(404)
          .json(formatResponse(false, null, "Pontuação não encontrada"));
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
  };
}
