import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import path from 'path';

// Configuração dos níveis de log
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Cores para os logs
const logColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
};

// Aplicar cores
winston.addColors(logColors);

// Formato personalizado para logs
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`,
  ),
);

// Formato para arquivos (sem cores)
const fileLogFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);

// Configuração dos transportes
const transports = [
  // Console para desenvolvimento
  new winston.transports.Console({
    format: logFormat,
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  }),
  
  // Arquivo de logs gerais
  new DailyRotateFile({
    filename: path.join('logs', 'application-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '14d',
    format: fileLogFormat,
    level: 'info',
  }),
  
  // Arquivo de logs de erro
  new DailyRotateFile({
    filename: path.join('logs', 'error-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '30d',
    format: fileLogFormat,
    level: 'error',
  }),
  
  // Arquivo de logs HTTP
  new DailyRotateFile({
    filename: path.join('logs', 'http-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '7d',
    format: fileLogFormat,
    level: 'http',
  }),
];

// Criar o logger principal
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  levels: logLevels,
  format: fileLogFormat,
  transports,
  // Não falhar em erros de log
  exitOnError: false,
});

// Criar diretório de logs se não existir
import fs from 'fs';
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Logger para desenvolvimento (com cores)
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: logFormat,
    level: 'debug',
  }));
}

// Funções auxiliares para logging estruturado
export const logError = (message: string, error?: any, context?: any) => {
  const logData = {
    message,
    error: error?.message || error,
    stack: error?.stack,
    context,
    timestamp: new Date().toISOString(),
  };
  
  logger.error(JSON.stringify(logData));
  
  // Em desenvolvimento, também logar no console
  if (process.env.NODE_ENV !== 'production') {
    console.error('🚨 ERROR:', logData);
  }
};

export const logWarn = (message: string, context?: any) => {
  const logData = {
    message,
    context,
    timestamp: new Date().toISOString(),
  };
  
  logger.warn(JSON.stringify(logData));
};

export const logInfo = (message: string, context?: any) => {
  const logData = {
    message,
    context,
    timestamp: new Date().toISOString(),
  };
  
  logger.info(JSON.stringify(logData));
};

export const logHttp = (message: string, context?: any) => {
  const logData = {
    message,
    context,
    timestamp: new Date().toISOString(),
  };
  
  logger.http(JSON.stringify(logData));
};

export const logDebug = (message: string, context?: any) => {
  const logData = {
    message,
    context,
    timestamp: new Date().toISOString(),
  };
  
  logger.debug(JSON.stringify(logData));
};

// Middleware para logging de requisições HTTP
export const httpLogger = (req: any, res: any, next: any) => {
  const start = Date.now();
  
  // Log da requisição
  logHttp(`Incoming ${req.method} ${req.originalUrl}`, {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    body: req.body,
    query: req.query,
    params: req.params,
  });
  
  // Interceptar o final da resposta
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logLevel = res.statusCode >= 400 ? 'warn' : 'info';
    
    const logData = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    };
    
    if (logLevel === 'warn') {
      logWarn(`HTTP ${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`, logData);
    } else {
      logInfo(`HTTP ${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`, logData);
    }
  });
  
  next();
};

// Função para logging de erros não capturados
export const setupGlobalErrorHandling = () => {
  // Capturar erros não tratados
  process.on('uncaughtException', (error) => {
    logError('Uncaught Exception', error, { type: 'uncaughtException' });
    process.exit(1);
  });
  
  process.on('unhandledRejection', (reason, promise) => {
    logError('Unhandled Rejection', reason, { 
      type: 'unhandledRejection',
      promise: promise.toString() 
    });
    process.exit(1);
  });
  
  // Capturar erros de SIGTERM
  process.on('SIGTERM', () => {
    logInfo('SIGTERM received, shutting down gracefully');
    process.exit(0);
  });
  
  // Capturar erros de SIGINT
  process.on('SIGINT', () => {
    logInfo('SIGINT received, shutting down gracefully');
    process.exit(0);
  });
};

export default logger;
