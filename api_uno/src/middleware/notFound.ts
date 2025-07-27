import { Request, Response } from "express";
import { formatResponse } from "../utils/response";

export const notFoundHandler = (req: Request, res: Response): void => {
  res
    .status(404)
    .json(
      formatResponse(
        false,
        null,
        `Rota ${req.method} ${req.path} não encontrada`,
        ["A rota solicitada não existe"]
      )
    );
};
