import { Request, Response } from "express";
import { CardService } from "../services";
import { validateCard } from "../utils/validation";
import { formatResponse } from "../utils/response";

export class CardController {
  private cardService: CardService;

  constructor() {
    this.cardService = new CardService();
  }

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = validateCard(req.body);

      if (!validation.isValid) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Dados inválidos", validation.errors)
          );
        return;
      }

      const card = await this.cardService.createCard(req.body);
      res
        .status(201)
        .json(formatResponse(true, card, "Carta criada com sucesso"));
    } catch (error: any) {
      if (error.message === "O jogo especificado não existe") {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Jogo não encontrado", [error.message])
          );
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
      const card = await this.cardService.getCardById(`${id}`);

      if (!card) {
        res
          .status(404)
          .json(formatResponse(false, null, "Carta não encontrada"));
        return;
      }

      res.status(200).json(formatResponse(true, card, "Carta encontrada"));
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
      const validation = validateCard(req.body);

      if (!validation.isValid) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Dados inválidos", validation.errors)
          );
        return;
      }

      const card = await this.cardService.updateCard(`${id}`, req.body);
      res.status(200).json(formatResponse(true, card, "Carta atualizada com sucesso"));
    } catch (error: any) {
      if (error.code === "P2025") {
        res
          .status(404)
          .json(formatResponse(false, null, "Carta não encontrada"));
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
      await this.cardService.deleteCard(`${id}`);
      res.status(200).json(formatResponse(true, null, "Carta excluída com sucesso"));
    } catch (error: any) {
      if (error.code === "P2025") {
        res
          .status(404)
          .json(formatResponse(false, null, "Carta não encontrada"));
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
