import { Request, Response, NextFunction } from "express";
import { AuthUtils, TokenBlacklist } from "../utils/auth";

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
    res.status(401).json({ error: "Access token required" });
    return;
  }

  // Check if token is blacklisted
  if (TokenBlacklist.isTokenBlacklisted(token)) {
    res.status(401).json({ error: "Token has been invalidated" });
    return;
  }

  try {
    const decoded = AuthUtils.verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: "Invalid or expired token" });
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
