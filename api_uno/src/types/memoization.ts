export interface MemoizationConfig {
  maxSize: number;
  ttl: number;
  includePaths: string[];
  includeMethods: string[];
  enableLogging: boolean;
  cleanupInterval: number;
}

export interface CacheEntry {
  data: any;
  timestamp: number;
  accessCount: number;
  lastAccessed: number;
}

export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  maxSize: number;
  hitRate: number;
}
