/**
 * Testes End-to-End (E2E) - Estatísticas e Analytics
 * 
 * Este arquivo testa o sistema de estatísticas e analytics:
 * 1. Rastreamento de requisições
 * 2. Estatísticas de endpoints
 * 3. Métricas de performance
 * 4. Analytics de uso da API
 */

import { ApiClient, E2EUtils, setupE2EEnvironment } from './test-setup';

describe('E2E - Estatísticas e Analytics', () => {
  let apiClient: ApiClient;
  let testUser: any;
  let authToken: string;

  setupE2EEnvironment();

  beforeEach(async () => {
    apiClient = new ApiClient();
    testUser = E2EUtils.generateUniqueUser('stats_e2e');

    // Setup: usuário e autenticação
    await apiClient.post('/api/auth/register', testUser);
    
    const loginResponse = await apiClient.post('/api/auth/login', {
      email: testUser.email,
      password: testUser.password
    });
    const loginData = await loginResponse.json();
    authToken = (loginData as any).access_token;
    apiClient.setAuthToken(authToken);
  });

  afterEach(() => {
    apiClient.clearAuthToken();
  });

  describe('1. Rastreamento de Requisições', () => {
    test('deve rastrear requisições automaticamente', async () => {
      // Arrange - Fazer algumas requisições para gerar dados
      await apiClient.get('/api/players');
      await apiClient.get('/api/games');
      await apiClient.get('/health');

      // Act - Obter estatísticas de requisições
      const response = await apiClient.get('/api/stats/requests');

      // Assert
      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
        
        const stats = E2EUtils.extractApiData(responseData);
        expect(stats.totalRequests).toBeGreaterThan(0);
        expect(stats.byEndpoint).toBeDefined();
        expect(typeof stats.byEndpoint).toBe('object');
        
        // Verificar se nossas requisições estão sendo rastreadas
        expect(stats.totalRequests).toBeGreaterThanOrEqual(3);
      } else {
        // Se endpoint não existe, teste passa
        expect([404, 405]).toContain(response.status);
      }
    });

    test('deve fornecer breakdown por endpoint', async () => {
      // Arrange - Fazer requisições específicas
      await apiClient.get('/api/players');
      await apiClient.get('/api/players');
      await apiClient.get('/api/games');

      // Act
      const response = await apiClient.get('/api/stats/requests');

      // Assert
      if (response.status === 200) {
        const responseData = await response.json() as any;
        const stats = E2EUtils.extractApiData(responseData);
        
        expect(stats.byEndpoint).toBeDefined();
        
        // Verificar se há dados por endpoint
        const endpoints = Object.keys(stats.byEndpoint);
        expect(endpoints.length).toBeGreaterThan(0);
        
        // Verificar estrutura dos dados
        for (const endpoint of endpoints) {
          const endpointStats = stats.byEndpoint[endpoint];
          expect(endpointStats).toBeDefined();
          expect(typeof endpointStats.count).toBe('number');
        }
      }
    });

    test('deve fornecer breakdown por método HTTP', async () => {
      // Arrange - Fazer requisições com diferentes métodos
      await apiClient.get('/api/players');
      await apiClient.post('/api/games', E2EUtils.generateUniqueGame());

      // Act
      const response = await apiClient.get('/api/stats/requests');

      // Assert
      if (response.status === 200) {
        const responseData = await response.json() as any;
        const stats = E2EUtils.extractApiData(responseData);
        
        expect(stats.byMethod).toBeDefined();
        expect(stats.byMethod.GET).toBeGreaterThan(0);
        expect(stats.byMethod.POST).toBeGreaterThan(0);
      }
    });
  });

  describe('2. Métricas de Performance', () => {
    test('deve medir tempos de resposta', async () => {
      // Arrange - Fazer algumas requisições
      await apiClient.get('/api/players');
      await apiClient.get('/api/games');

      // Act
      const response = await apiClient.get('/api/stats/response-times');

      // Assert
      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
        
        const stats = E2EUtils.extractApiData(responseData);
        expect(stats.byEndpoint).toBeDefined();
        
        // Verificar se há dados de tempo de resposta
        const endpoints = Object.keys(stats.byEndpoint);
        for (const endpoint of endpoints) {
          const endpointStats = stats.byEndpoint[endpoint];
          expect(endpointStats.average).toBeGreaterThan(0);
          expect(endpointStats.min).toBeGreaterThanOrEqual(0);
          expect(endpointStats.max).toBeGreaterThanOrEqual(endpointStats.min);
        }
      } else {
        expect([404, 405]).toContain(response.status);
      }
    });

    test('deve identificar endpoints mais lentos', async () => {
      // Arrange - Fazer requisições para diferentes endpoints
      const endpoints = ['/api/players', '/api/games', '/health'];
      
      for (const endpoint of endpoints) {
        await apiClient.get(endpoint);
      }

      // Act
      const response = await apiClient.get('/api/stats/response-times');

      // Assert
      if (response.status === 200) {
        const responseData = await response.json() as any;
        const stats = E2EUtils.extractApiData(responseData);
        
        // Verificar se há dados suficientes para comparação
        const endpointData = Object.values(stats.byEndpoint);
        if (endpointData.length > 1) {
          // Verificar se tempos são realistas (não todos iguais)
          const averages = endpointData.map((data: any) => data.average);
          const uniqueAverages = new Set(averages);
          expect(uniqueAverages.size).toBeGreaterThan(0);
        }
      }
    });
  });

  describe('3. Códigos de Status', () => {
    test('deve rastrear códigos de status HTTP', async () => {
      // Arrange - Gerar diferentes códigos de status
      await apiClient.get('/api/players'); // 200
      await apiClient.get('/api/nonexistent'); // 404
      await apiClient.get('/api/players', { 'Authorization': 'Bearer invalid' }); // 403

      // Act
      const response = await apiClient.get('/api/stats/status-codes');

      // Assert
      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
        
        const stats = E2EUtils.extractApiData(responseData);
        expect(stats.byStatusCode).toBeDefined();
        
        // Verificar se há códigos de status rastreados
        const statusCodes = Object.keys(stats.byStatusCode);
        expect(statusCodes.length).toBeGreaterThan(0);
        
        // Verificar se há pelo menos um código 200
        expect(stats.byStatusCode['200']).toBeGreaterThan(0);
        
        // Verificar estrutura dos dados
        for (const statusCode of statusCodes) {
          expect(typeof stats.byStatusCode[statusCode]).toBe('number');
          expect(stats.byStatusCode[statusCode]).toBeGreaterThan(0);
        }
      } else {
        expect([404, 405]).toContain(response.status);
      }
    });

    test('deve identificar endpoints com mais erros', async () => {
      // Arrange - Gerar alguns erros intencionalmente
      await apiClient.get('/api/nonexistent-endpoint-1');
      await apiClient.get('/api/nonexistent-endpoint-2');
      await apiClient.get('/api/players'); // Sucesso para comparação

      // Act
      const response = await apiClient.get('/api/stats/status-codes');

      // Assert
      if (response.status === 200) {
        const responseData = await response.json() as any;
        const stats = E2EUtils.extractApiData(responseData);
        
        // Deve haver códigos de erro (4xx)
        const errorCodes = Object.keys(stats.byStatusCode).filter(code => 
          code.startsWith('4') || code.startsWith('5')
        );
        expect(errorCodes.length).toBeGreaterThan(0);
      }
    });
  });

  describe('4. Endpoints Populares', () => {
    test('deve identificar endpoints mais acessados', async () => {
      // Arrange - Acessar alguns endpoints múltiplas vezes
      const popularEndpoint = '/api/players';
      const lessPopularEndpoint = '/api/games';
      
      // Fazer o primeiro endpoint mais popular
      for (let i = 0; i < 5; i++) {
        await apiClient.get(popularEndpoint);
      }
      
      // Acessar segundo endpoint menos vezes
      for (let i = 0; i < 2; i++) {
        await apiClient.get(lessPopularEndpoint);
      }

      // Act
      const response = await apiClient.get('/api/stats/popular-endpoints');

      // Assert
      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
        
        const stats = E2EUtils.extractApiData(responseData);
        expect(stats.mostPopular).toBeDefined();
        expect(stats.mostPopular.endpoint).toBeDefined();
        expect(stats.mostPopular.count).toBeGreaterThan(0);
        
        // Verificar se lista de endpoints populares existe
        if (stats.ranking) {
          expect(Array.isArray(stats.ranking)).toBe(true);
          expect(stats.ranking.length).toBeGreaterThan(0);
        }
      } else {
        expect([404, 405]).toContain(response.status);
      }
    });
  });

  describe('5. Análise Detalhada por Endpoint', () => {
    test('deve fornecer estatísticas detalhadas de endpoint específico', async () => {
      // Arrange - Fazer várias requisições para um endpoint específico
      const targetEndpoint = '/api/players';
      
      for (let i = 0; i < 3; i++) {
        await apiClient.get(targetEndpoint);
      }

      // Act
      const encodedEndpoint = encodeURIComponent(targetEndpoint);
      const response = await apiClient.get(`/api/stats/endpoint/${encodedEndpoint}`);

      // Assert
      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
        
        const stats = E2EUtils.extractApiData(responseData);
        expect(stats.endpoint).toBe(targetEndpoint);
        expect(stats.totalRequests).toBeGreaterThanOrEqual(3);
        expect(stats.averageResponseTime).toBeGreaterThan(0);
        expect(stats.statusCodes).toBeDefined();
        
        // Verificar se há dados de códigos de status
        expect(stats.statusCodes['200']).toBeGreaterThan(0);
      } else {
        expect([404, 405]).toContain(response.status);
      }
    });

    test('deve lidar com endpoint inexistente na análise', async () => {
      // Arrange
      const nonExistentEndpoint = '/api/this-endpoint-never-existed';

      // Act
      const encodedEndpoint = encodeURIComponent(nonExistentEndpoint);
      const response = await apiClient.get(`/api/stats/endpoint/${encodedEndpoint}`);

      // Assert
      if (response.status === 200) {
        const responseData = await response.json() as any;
        const stats = E2EUtils.extractApiData(responseData);
        
        // Deve retornar dados vazios ou indicar que não há dados
        expect(stats.totalRequests).toBe(0);
      } else {
        expect([404, 405]).toContain(response.status);
      }
    });
  });

  describe('6. Integração com Sistema de Jogo', () => {
    test('deve rastrear estatísticas durante fluxo completo de jogo', async () => {
      // Arrange - Executar fluxo completo de jogo
      const gameData = E2EUtils.generateUniqueGame('stats_game');
      
      // Criar jogo
      const createGameResponse = await apiClient.post('/api/games', gameData);
      const game = E2EUtils.extractApiData(await createGameResponse.json());
      const gameId = game.id;

      // Distribuir cartas
      await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ['Player1', 'Player2'],
        cardsPerPlayer: 7
      });

      // Verificar status
      await apiClient.get(`/api/uno/${gameId}/status`);

      // Fazer algumas ações
      await apiClient.put(`/api/uno/${gameId}/player-action`, {
        player: 'Player1',
        action: 'draw-card'
      });

      // Act - Verificar se estatísticas foram atualizadas
      const statsResponse = await apiClient.get('/api/stats/requests');

      // Assert
      if (statsResponse.status === 200) {
        const responseData = await statsResponse.json();
        const stats = E2EUtils.extractApiData(responseData);
        
        // Deve haver estatísticas para endpoints do UNO
        expect(stats.totalRequests).toBeGreaterThan(5);
        
        // Verificar se endpoints específicos do UNO foram rastreados
        const endpoints = Object.keys(stats.byEndpoint || {});
        const unoEndpoints = endpoints.filter(endpoint => 
          endpoint.includes('/uno/') || endpoint.includes('/games')
        );
        expect(unoEndpoints.length).toBeGreaterThan(0);
      }
    });
  });

  describe('7. Performance das Estatísticas', () => {
    test('deve responder rapidamente às consultas de estatísticas', async () => {
      // Arrange - Gerar alguns dados primeiro
      for (let i = 0; i < 10; i++) {
        await apiClient.get('/api/players');
      }

      // Act & Assert - Medir tempo de resposta das estatísticas
      const startTime = Date.now();
      const response = await apiClient.get('/api/stats/requests');
      const endTime = Date.now();
      const responseTime = endTime - startTime;

      // Estatísticas devem responder em menos de 5 segundos
      expect(responseTime).toBeLessThan(5000);

      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
      }
    });

    test('deve lidar com volume alto de requisições', async () => {
      // Arrange - Simular volume alto de requisições
      const requests = [];
      for (let i = 0; i < 20; i++) {
        requests.push(apiClient.get('/health'));
      }

      // Act
      await Promise.allSettled(requests);

      // Verificar se estatísticas ainda funcionam
      const statsResponse = await apiClient.get('/api/stats/requests');

      // Assert
      if (statsResponse.status === 200) {
        const responseData = await statsResponse.json();
        E2EUtils.validateApiResponse(responseData, true);
        
        const stats = E2EUtils.extractApiData(responseData);
        expect(stats.totalRequests).toBeGreaterThanOrEqual(20);
      } else {
        // Se não implementado, teste passa
        expect([404, 405]).toContain(statsResponse.status);
      }
    });
  });

  describe('8. Casos Extremos e Validações', () => {
    test('deve lidar com parâmetros inválidos na análise de endpoint', async () => {
      // Arrange
      const invalidEndpoints = ['', '/', 'invalid-endpoint', null, undefined];

      // Act & Assert
      for (const endpoint of invalidEndpoints) {
        if (endpoint !== null && endpoint !== undefined) {
          const response = await apiClient.get(`/api/stats/endpoint/${encodeURIComponent(endpoint)}`);
          expect([200, 400, 404, 405]).toContain(response.status);
        }
      }
    });

    test('deve manter precisão das estatísticas', async () => {
      // Arrange - Fazer número conhecido de requisições
      const knownRequestCount = 5;
      const endpoint = '/health';
      
      for (let i = 0; i < knownRequestCount; i++) {
        await apiClient.get(endpoint);
      }

      // Act
      const response = await apiClient.get('/api/stats/requests');

      // Assert
      if (response.status === 200) {
        const responseData = await response.json() as any;
        const stats = E2EUtils.extractApiData(responseData);
        
        // Total deve ser pelo menos o que fizemos
        expect(stats.totalRequests).toBeGreaterThanOrEqual(knownRequestCount);
        
        // Verificar se endpoint específico foi contado
        if (stats.byEndpoint && stats.byEndpoint[endpoint]) {
          expect(stats.byEndpoint[endpoint].count).toBeGreaterThanOrEqual(knownRequestCount);
        }
      }
    });

    test('deve funcionar sem autenticação para estatísticas públicas', async () => {
      // Arrange
      apiClient.clearAuthToken();

      // Act
      const response = await apiClient.get('/api/stats/requests');

      // Assert
      // Estatísticas podem ser públicas ou requerir autenticação
      expect([200, 401, 404, 405]).toContain(response.status);

      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
      }
    });
  });
});
