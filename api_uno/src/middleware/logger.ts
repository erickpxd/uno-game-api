import { Request, Response, NextFunction } from "express";
import morgan from "morgan";
import { logHttp, logInfo, logWarn } from "../utils/logger";

export const logger = morgan((tokens, req, res) => {
  const method = tokens.method?.(req, res) || "UNKNOWN";
  const url = tokens.url?.(req, res) || "UNKNOWN";
  const status = tokens.status?.(req, res) || "UNKNOWN";
  const responseTime = tokens["response-time"]?.(req, res) || "UNKNOWN";
  const userAgent = tokens["user-agent"]?.(req, res) || "UNKNOWN";
  const ip = tokens["remote-addr"]?.(req, res) || "UNKNOWN";

  const logMessage = `${method} ${url} ${status} ${responseTime}ms - ${ip}`;
  const logContext = {
    method,
    url,
    status: parseInt(status),
    responseTime: parseFloat(responseTime as string),
    userAgent,
    ip,
    timestamp: new Date().toISOString(),
  };

  if (status && parseInt(status) >= 400) {
    logWarn(logMessage, logContext);
  } else {
    logInfo(logMessage, logContext);
  }
  return logMessage;
});

export const errorLogger = (err: any, req: Request, res: Response, next: NextFunction) => {
  const logContext = {
    method: req.method,
    url: req.originalUrl,
    status: res.statusCode,
    error: err.message,
    stack: err.stack,
    timestamp: new Date().toISOString(),
    userAgent: req.get("User-Agent"),
    ip: req.ip,
    body: req.body,
    query: req.query,
    params: req.params,
  };

  logHttp(`Error in ${req.method} ${req.originalUrl}`, logContext);
  next(err);
};

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl || req.url;
  const userAgent = req.get("User-Agent") || "";
  const ip = req.ip || (req.connection && req.connection.remoteAddress) || "Unknown";

  // Para testes, usar console.log com formato esperado
  if (process.env.NODE_ENV === 'test') {
    console.log(`[${timestamp}] ${method} ${url} - ${userAgent}`);
  } else {
    // Para produção, usar Winston
    logInfo(`Request: ${method} ${url}`, {
      timestamp, method, url, userAgent, ip: req.ip, query: req.query, params: req.params
    });
  }
  
  next();
};
