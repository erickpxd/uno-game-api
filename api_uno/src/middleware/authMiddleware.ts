import { Request, Response, NextFunction } from "express";
import { AuthUtils, TokenBlacklist } from "../utils/auth";
import { formatResponse } from "../utils/response";

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    username: string;
  };
}

export const authenticateToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  console.log(">>>>>>>>>>>>>>", token);

  if (!token) {
    res
      .status(401)
      .json(formatResponse(false, null, "", ["Access token required"]));
    return;
  }

  // Check if token is blacklisted
  if (TokenBlacklist.isTokenBlacklisted(token)) {
    res
      .status(401)
      .json(formatResponse(false, null, "", ["Token has been invalidated"]));
    return;
  }

  try {
    const decoded = AuthUtils.verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    res
      .status(403)
      .json(formatResponse(false, null, "", ["Invalid or expired token"]));
    return;
  }
};

export const extractTokenFromBody = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // For endpoints that receive token in body instead of header
  if (req.body.access_token) {
    req.headers.authorization = `Bearer ${req.body.access_token}`;
  }
  next();
};
