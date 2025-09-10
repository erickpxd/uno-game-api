import { Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export interface TrackingData {
  endpointAccess: string;
  requestMethod: string;
  statusCode: number;
  responseTime: number;
  userId?: string;
}

export const trackingMiddleware = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();

    // Captura o userId se disponível (do middleware de autenticação)
    const userId = (req as any).user?.id;

    // Função para salvar os dados de rastreamento
    const saveTrackingData = async (statusCode: number) => {
      try {
        const endTime = Date.now();
        const responseTime = endTime - startTime;

        const trackingData: TrackingData = {
          endpointAccess: req.path,
          requestMethod: req.method,
          statusCode,
          responseTime,
          userId,
        };

        // Salva no banco de dados de forma assíncrona (não bloqueia a resposta)
        // Pular durante testes para evitar erros de conexão com banco
        if (process.env.NODE_ENV !== "test") {
          prisma.apiTracking
            .create({
              data: trackingData,
            })
            .catch((error) => {
              console.error("Erro ao salvar dados de rastreamento:", error);
            });
        }
      } catch (error) {
        console.error("Erro no middleware de rastreamento:", error);
      }
    };

    // Intercepta a resposta para capturar o status code
    const originalSend = res.send;
    const originalJson = res.json;
    const originalStatus = res.status;

    let statusCode = 200;

    res.status = function (code: number) {
      statusCode = code;
      return originalStatus.call(this, code);
    };

    res.send = function (body: any) {
      saveTrackingData(statusCode);
      return originalSend.call(this, body);
    };

    res.json = function (body: any) {
      saveTrackingData(statusCode);
      return originalJson.call(this, body);
    };

    next();
  };
};
