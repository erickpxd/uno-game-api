import { Request, Response, NextFunction } from "express";
import { formatResponse } from "../utils/response";

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error("Erro não tratado:", err);

  // Verificar se é erro do Prisma
  if (err.message.includes("P2002")) {
    res
      .status(409)
      .json(
        formatResponse(false, null, "Conflito: dados duplicados", [err.message])
      );
    return;
  }

  if (err.message.includes("P2025")) {
    res
      .status(404)
      .json(
        formatResponse(false, null, "Recurso não encontrado", [err.message])
      );
    return;
  }

  res
    .status(500)
    .json(
      formatResponse(false, null, "Erro interno do servidor", [err.message])
    );
};
