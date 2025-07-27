import { Request, Response, NextFunction } from "express";
import { formatResponse } from "../utils/response";

export const validateContentType = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (req.method === "POST" || req.method === "PUT") {
    if (!req.is("application/json")) {
      res
        .status(400)
        .json(
          formatResponse(
            false,
            null,
            "Content-Type deve ser application/json",
            ["Header Content-Type inválido"]
          )
        );
      return;
    }
  }
  next();
};
