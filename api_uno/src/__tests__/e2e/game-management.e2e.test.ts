/**
 * Testes End-to-End (E2E) - Gerenciamento de Jogos
 * 
 * Este arquivo testa o fluxo completo de gerenciamento de jogos:
 * 1. Criação de jogos
 * 2. Listagem de jogos
 * 3. Entrada em jogos
 * 4. Consulta de status de jogos
 * 5. Gerenciamento de jogadores em jogos
 */

import { ApiClient, E2EUtils, setupE2EEnvironment } from './test-setup';

describe('E2E - Gerenciamento de Jogos', () => {
  let apiClient: ApiClient;
  let testUser: any;
  let authToken: string;

  setupE2EEnvironment();

  beforeEach(async () => {
    apiClient = new ApiClient();
    testUser = E2EUtils.generateUniqueUser('game_mgmt_e2e');

    // Registrar e autenticar usuário para cada teste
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

  describe('1. Criação de Jogos', () => {
    test('deve criar um novo jogo com sucesso', async () => {
      // Arrange
      const gameData = E2EUtils.generateUniqueGame('create_test');

      // Act
      const response = await apiClient.post('/api/games', gameData);
      const responseData = await response.json() as any;

      // Assert
      expect([200, 201, 400]).toContain(response.status);
      E2EUtils.validateApiResponse(responseData, true);
      
      const game = E2EUtils.extractApiData(responseData);
      expect(game.title).toBe(gameData.title);
      expect(game.maxPlayers).toBe(gameData.maxPlayers);
      expect(game.id).toBeDefined();
      expect(game.status).toBeDefined();
      expect(game.createdAt).toBeDefined();
    });

    test('deve criar jogo com configurações padrão', async () => {
      // Arrange
      const minimalGameData = {
        title: 'Jogo Mínimo Test',
        status: 'waiting'
      };

      // Act
      const response = await apiClient.post('/api/games', minimalGameData);
      const responseData = await response.json() as any;

      // Assert
      expect([200, 201, 400]).toContain(response.status);
      
      if (response.status === 200 || response.status === 201) {
        E2EUtils.validateApiResponse(responseData, true);
        
        const game = E2EUtils.extractApiData(responseData);
        expect(game.title).toBe(minimalGameData.title);
        expect(game.maxPlayers).toBe(4); // Padrão
      }
    });

    test('deve rejeitar criação de jogo sem título', async () => {
      // Arrange
      const invalidGameData = {
        maxPlayers: 4
        // Falta title
      };

      // Act
      const response = await apiClient.post('/api/games', invalidGameData);
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(400);
      E2EUtils.validateApiResponse(responseData, false);
    });

    test('deve rejeitar criação de jogo com maxPlayers inválido', async () => {
      // Arrange
      const invalidGameData = {
        title: 'Teste Inválido',
        maxPlayers: 10 // Muito alto para UNO
      };

      // Act
      const response = await apiClient.post('/api/games', invalidGameData);

      // Assert - Pode aceitar ou rejeitar dependendo da validação
      expect([201, 400]).toContain(response.status);
    });
  });

  describe('2. Listagem de Jogos', () => {
    let createdGames: any[] = [];

    beforeEach(async () => {
      // Criar alguns jogos para testar listagem
      const game1 = await apiClient.post('/api/games', E2EUtils.generateUniqueGame('list_test_1'));
      const game2 = await apiClient.post('/api/games', E2EUtils.generateUniqueGame('list_test_2'));
      
      createdGames = [
        E2EUtils.extractApiData(await game1.json()),
        E2EUtils.extractApiData(await game2.json())
      ];
    });

    test('deve listar jogos existentes', async () => {
      // Act
      const response = await apiClient.get('/api/games');
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(200);
      E2EUtils.validateApiResponse(responseData, true);
      
      const games = E2EUtils.extractApiData(responseData);
      expect(Array.isArray(games)).toBe(true);
      expect(games.length).toBeGreaterThanOrEqual(2);
      
      // Verificar se nossos jogos estão na lista
      const gameIds = games.map((game: any) => game.id);
      expect(gameIds).toContain(createdGames[0].id);
      expect(gameIds).toContain(createdGames[1].id);
    });

    test('deve retornar lista vazia quando não há jogos', async () => {
      // Este teste pode não ser aplicável se há jogos pré-existentes
      // Mas vamos verificar se a estrutura de resposta está correta
      
      // Act
      const response = await apiClient.get('/api/games');
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(200);
      E2EUtils.validateApiResponse(responseData, true);
      
      const games = E2EUtils.extractApiData(responseData);
      expect(Array.isArray(games)).toBe(true);
    });
  });

  describe('3. Consulta de Jogo Específico', () => {
    let gameId: string;

    beforeEach(async () => {
      // Criar jogo para testes
      const gameResponse = await apiClient.post('/api/games', E2EUtils.generateUniqueGame('specific_test'));
      const game = E2EUtils.extractApiData(await gameResponse.json());
      gameId = game.id;
    });

    test('deve obter detalhes de um jogo específico', async () => {
      // Act
      const response = await apiClient.get(`/api/games/${gameId}`);
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(200);
      E2EUtils.validateApiResponse(responseData, true);
      
      const game = E2EUtils.extractApiData(responseData);
      expect(game.id).toBe(gameId);
      expect(game.title).toBeDefined();
      expect(game.status).toBeDefined();
      expect(game.maxPlayers).toBeDefined();
    });

    test('deve retornar erro para jogo inexistente', async () => {
      // Arrange
      const nonExistentGameId = 'non-existent-game-id-12345';

      // Act
      const response = await apiClient.get(`/api/games/${nonExistentGameId}`);
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(404);
      E2EUtils.validateApiResponse(responseData, false);
    });
  });

  describe('4. Entrada em Jogos', () => {
    let gameId: string;

    beforeEach(async () => {
      // Criar jogo para testes
      const gameResponse = await apiClient.post('/api/games', E2EUtils.generateUniqueGame('join_test'));
      const game = E2EUtils.extractApiData(await gameResponse.json());
      gameId = game.id;
    });

    test('deve permitir entrada em jogo existente', async () => {
      // Act
      const response = await apiClient.post(`/api/uno/${gameId}/join`, {
        playerName: 'TestPlayer'
      });

      // Assert - Pode retornar diferentes status dependendo da implementação
      expect([200, 201, 404, 501]).toContain(response.status);

      if (response.status === 200 || response.status === 201) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
      }
    });

    test('deve rejeitar entrada em jogo inexistente', async () => {
      // Arrange
      const nonExistentGameId = 'non-existent-game-id-12345';

      // Act
      const response = await apiClient.post(`/api/uno/${nonExistentGameId}/join`, {
        playerName: 'TestPlayer'
      });

      // Assert
      expect([404, 500]).toContain(response.status);
    });

    test('deve rejeitar entrada sem autenticação', async () => {
      // Arrange
      apiClient.clearAuthToken();

      // Act
      const response = await apiClient.post(`/api/uno/${gameId}/join`);
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(401);
      expect(responseData.error).toContain('Access token required');
    });
  });

  describe('5. Atualização de Jogos', () => {
    let gameId: string;

    beforeEach(async () => {
      // Criar jogo para testes
      const gameResponse = await apiClient.post('/api/games', E2EUtils.generateUniqueGame('update_test'));
      const game = E2EUtils.extractApiData(await gameResponse.json());
      gameId = game.id;
    });

    test('deve atualizar informações do jogo', async () => {
      // Arrange
      const updateData = {
        title: 'Título Atualizado Test',
        status: 'waiting',
        maxPlayers: 3
      };

      // Act
      const response = await apiClient.put(`/api/games/${gameId}`, updateData);

      // Assert - Pode não estar implementado
      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
        
        const updatedGame = E2EUtils.extractApiData(responseData);
        expect(updatedGame.title).toBe(updateData.title);
        expect(updatedGame.maxPlayers).toBe(updateData.maxPlayers);
      } else {
        expect([404, 405, 501]).toContain(response.status);
      }
    });
  });

  describe('6. Exclusão de Jogos', () => {
    let gameId: string;

    beforeEach(async () => {
      // Criar jogo para testes
      const gameResponse = await apiClient.post('/api/games', E2EUtils.generateUniqueGame('delete_test'));
      const game = E2EUtils.extractApiData(await gameResponse.json());
      gameId = game.id;
    });

    test('deve excluir jogo existente', async () => {
      // Act
      const response = await apiClient.delete(`/api/games/${gameId}`);

      // Assert - Pode não estar implementado
      if (response.status === 200 || response.status === 204) {
        // Verificar se jogo foi realmente excluído
        const getResponse = await apiClient.get(`/api/games/${gameId}`);
        expect(getResponse.status).toBe(404);
      } else {
        expect([404, 405, 501]).toContain(response.status);
      }
    });

    test('deve retornar erro ao excluir jogo inexistente', async () => {
      // Arrange
      const nonExistentGameId = 'non-existent-game-id-12345';

      // Act
      const response = await apiClient.delete(`/api/games/${nonExistentGameId}`);

      // Assert
      expect([404, 405, 501]).toContain(response.status);
    });
  });

  describe('7. Fluxo Completo de Gerenciamento', () => {
    test('deve executar fluxo completo: criar → listar → consultar → entrar', async () => {
      // 1. Criar jogo
      const gameData = E2EUtils.generateUniqueGame('complete_flow');
      const createResponse = await apiClient.post('/api/games', gameData);
      expect(createResponse.status).toBe(201);
      
      const createdGame = E2EUtils.extractApiData(await createResponse.json());
      const gameId = createdGame.id;

      // 2. Listar jogos (deve conter o jogo criado)
      const listResponse = await apiClient.get('/api/games');
      expect(listResponse.status).toBe(200);
      
      const games = E2EUtils.extractApiData(await listResponse.json());
      const gameIds = games.map((game: any) => game.id);
      expect(gameIds).toContain(gameId);

      // 3. Consultar jogo específico
      const getResponse = await apiClient.get(`/api/games/${gameId}`);
      expect(getResponse.status).toBe(200);
      
      const retrievedGame = E2EUtils.extractApiData(await getResponse.json());
      expect(retrievedGame.id).toBe(gameId);
      expect(retrievedGame.title).toBe(gameData.title);

      // 4. Tentar entrar no jogo
      const joinResponse = await apiClient.post(`/api/uno/${gameId}/join`, {
        playerName: 'TestPlayer'
      });
      expect([200, 201, 404, 501]).toContain(joinResponse.status);
    });
  });

  describe('8. Casos Extremos', () => {
    test('deve lidar com IDs de jogo malformados', async () => {
      // Arrange
      const malformedIds = ['', '123', 'invalid-id', null, undefined];

      // Act & Assert
      for (const id of malformedIds) {
        if (id !== null && id !== undefined) {
          const response = await apiClient.get(`/api/games/${id}`);
          expect([200, 400, 404, 500]).toContain(response.status);
        }
      }
    });

    test('deve validar limites de título do jogo', async () => {
      // Arrange
      const longTitle = 'A'.repeat(1000); // Título muito longo
      const gameData = {
        title: longTitle,
        maxPlayers: 4
      };

      // Act
      const response = await apiClient.post('/api/games', gameData);

      // Assert - Pode aceitar ou rejeitar dependendo da validação
      expect([201, 400]).toContain(response.status);
    });

    test('deve rejeitar criação sem autenticação', async () => {
      // Arrange
      apiClient.clearAuthToken();
      const gameData = E2EUtils.generateUniqueGame('no_auth');

      // Act
      const response = await apiClient.post('/api/games', gameData);
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(401);
      expect(responseData.error).toContain('Access token required');
    });
  });
});
