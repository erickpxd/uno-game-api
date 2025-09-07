export { trackingMiddleware } from "./tracking";
// Middleware de autenticação
export { authenticateToken } from './authMiddleware';

// Middleware de logging
export { requestLogger } from './logger';

// Middleware de tratamento de erros
export { notFoundHandler } from './notFound';
export { errorHandler } from './errorHandler';

// Middleware de validação
export { validateContentType } from './validation';

// Middleware de cache
export { MemoizationMiddleware } from './memoization';
export { UNOCacheConfig } from './uno-cache-config';
export { createCachedRouter, setupCacheMiddleware, clearAllCaches } from './memoization-example';
