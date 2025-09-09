/**
 * Setup para testes End-to-End (E2E)
 * Configuração global para todos os testes E2E
 */

export const E2E_CONFIG = {
  BASE_URL: process.env.TEST_BASE_URL || 'http://localhost:3000',
  TIMEOUT: 30000, // 30 segundos
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 segundo
};

/**
 * Utilitário para fazer requisições HTTP com fetch
 */
export class ApiClient {
  private baseUrl: string;
  private token?: string;

  constructor(baseUrl: string = E2E_CONFIG.BASE_URL) {
    this.baseUrl = baseUrl;
  }

  setAuthToken(token: string) {
    this.token = token;
  }

  clearAuthToken() {
    this.token = undefined;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    return headers;
  }

  async request(
    method: string,
    endpoint: string,
    body?: any,
    customHeaders?: Record<string, string>
  ): Promise<Response> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = { ...this.getHeaders(), ...customHeaders };

    const options: RequestInit = {
      method,
      headers,
    };

    if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    return response;
  }

  async get(endpoint: string, customHeaders?: Record<string, string>): Promise<Response> {
    return this.request('GET', endpoint, undefined, customHeaders);
  }

  async post(endpoint: string, body?: any, customHeaders?: Record<string, string>): Promise<Response> {
    return this.request('POST', endpoint, body, customHeaders);
  }

  async put(endpoint: string, body?: any, customHeaders?: Record<string, string>): Promise<Response> {
    return this.request('PUT', endpoint, body, customHeaders);
  }

  async patch(endpoint: string, body?: any, customHeaders?: Record<string, string>): Promise<Response> {
    return this.request('PATCH', endpoint, body, customHeaders);
  }

  async delete(endpoint: string, customHeaders?: Record<string, string>): Promise<Response> {
    return this.request('DELETE', endpoint, undefined, customHeaders);
  }
}

/**
 * Utilitários para testes E2E
 */
export class E2EUtils {
  /**
   * Gera dados de usuário únicos para testes
   */
  static generateUniqueUser(prefix: string = 'testuser') {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    
    return {
      username: `${prefix}_${timestamp}_${random}`,
      email: `${prefix}_${timestamp}_${random}@test.com`,
      password: 'testpassword123',
      name: `Test User ${timestamp}`,
      age: 25
    };
  }

  /**
   * Gera dados de jogo únicos para testes
   */
  static generateUniqueGame(prefix: string = 'testgame') {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    
    return {
      title: `${prefix}_${timestamp}_${random}`,
      status: 'waiting',
      maxPlayers: 4
    };
  }

  /**
   * Aguarda um tempo específico
   */
  static async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Retry de operação com tentativas
   */
  static async retry<T>(
    operation: () => Promise<T>,
    attempts: number = E2E_CONFIG.RETRY_ATTEMPTS,
    delay: number = E2E_CONFIG.RETRY_DELAY
  ): Promise<T> {
    for (let i = 0; i < attempts; i++) {
      try {
        return await operation();
      } catch (error) {
        if (i === attempts - 1) {
          throw error;
        }
        await this.sleep(delay);
      }
    }
    throw new Error('Retry failed');
  }

  /**
   * Valida estrutura de resposta padrão da API
   */
  static validateApiResponse(response: any, expectSuccess: boolean = true) {
    expect(response).toHaveProperty('success');
    expect(response).toHaveProperty('message');
    expect(response.success).toBe(expectSuccess);

    if (expectSuccess) {
      expect(response).toHaveProperty('data');
    } else {
      expect(response).toHaveProperty('errors');
    }
  }

  /**
   * Extrai dados da resposta da API
   */
  static extractApiData(response: any): any {
    this.validateApiResponse(response, true);
    const data = response.data;
    
    // Se data é um array, retornar diretamente
    if (Array.isArray(data)) {
      return data;
    }
    
    // Mapear propriedades para compatibilidade com testes
    if (data && typeof data === 'object') {
      // Processar breakdown para extrair estatísticas por endpoint e método
      const breakdown = data.breakdown || {};
      const byEndpoint: any = {};
      const byMethod: any = {};
      const byStatusCode: any = {};
      
      // Processar breakdown para extrair dados estruturados
      Object.keys(breakdown).forEach(endpoint => {
        const endpointData = breakdown[endpoint];
        if (typeof endpointData === 'object') {
          byEndpoint[endpoint] = {
            count: Object.values(endpointData).reduce((sum: number, count: any) => sum + (typeof count === 'number' ? count : 0), 0),
            methods: endpointData
          };
          
          // Extrair métodos HTTP
          Object.keys(endpointData).forEach(method => {
            byMethod[method] = (byMethod[method] || 0) + (endpointData[method] || 0);
          });
        }
      });
      
      // Encontrar endpoint mais popular
      let mostPopular = { endpoint: '', count: 0 };
      Object.keys(byEndpoint).forEach(endpoint => {
        if (byEndpoint[endpoint].count > mostPopular.count) {
          mostPopular = { endpoint, count: byEndpoint[endpoint].count };
        }
      });
      
      return {
        totalRequests: data.total_requests || data.totalRequests || 0,
        byEndpoint: byEndpoint,
        byMethod: byMethod,
        byStatusCode: data.byStatusCode || data.by_status_code || {},
        mostPopular: data.mostPopular || data.most_popular || mostPopular,
        endpoint: data.endpoint || '',
        responseTimes: data.responseTimes || data.response_times || {},
        statusCodes: data.statusCodes || data.status_codes || {},
        breakdown: breakdown, // Incluir breakdown original
        ...data // Incluir todas as outras propriedades originais
      };
    }
    
    return data;
  }

  /**
   * Extrai erros da resposta da API
   */
  static extractApiErrors(response: any): string[] {
    this.validateApiResponse(response, false);
    return response.errors || [];
  }
}

/**
 * Setup global para todos os testes E2E
 */
export const setupE2EEnvironment = () => {
  // Configurar timeout global para testes E2E
  jest.setTimeout(E2E_CONFIG.TIMEOUT);

  // Log de início dos testes
  beforeAll(() => {
    console.log('🚀 Iniciando testes End-to-End (E2E)');
    console.log(`📍 Base URL: ${E2E_CONFIG.BASE_URL}`);
  });

  // Log de fim dos testes
  afterAll(() => {
    console.log('✅ Testes End-to-End (E2E) finalizados');
  });
};
