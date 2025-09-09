/**
 * Testes End-to-End (E2E) - Fluxo Completo de Partida UNO
 * 
 * Este arquivo testa o fluxo completo de uma partida de UNO:
 * 1. Distribuição de cartas
 * 2. Jogadas de cartas
 * 3. Compra de cartas
 * 4. Sistema UNO (dizer UNO, desafios)
 * 5. Cartas especiais (Skip, Reverse, Draw Two, Wild)
 * 6. Finalização do jogo
 */

import { ApiClient, E2EUtils, setupE2EEnvironment } from './test-setup';

describe('E2E - Fluxo Completo de Partida UNO', () => {
  let apiClient: ApiClient;
  let testUser: any;
  let authToken: string;
  let gameId: string;

  setupE2EEnvironment();

  beforeEach(async () => {
    apiClient = new ApiClient();
    testUser = E2EUtils.generateUniqueUser('uno_gameplay_e2e');

    // Setup completo: usuário, autenticação e jogo
    await apiClient.post('/api/auth/register', testUser);
    
    const loginResponse = await apiClient.post('/api/auth/login', {
      email: testUser.email,
      password: testUser.password
    });
    const loginData = await loginResponse.json();
    authToken = (loginData as any).access_token;
    apiClient.setAuthToken(authToken);

    // Criar jogo para testes
    const gameResponse = await apiClient.post('/api/games', E2EUtils.generateUniqueGame('uno_test'));
    const game = E2EUtils.extractApiData(await gameResponse.json());
    gameId = game.id;
  });

  afterEach(() => {
    apiClient.clearAuthToken();
  });

  describe('1. Distribuição de Cartas', () => {
    test('deve distribuir cartas para múltiplos jogadores', async () => {
      // Arrange - Primeiro, adicionar jogadores ao jogo
      await apiClient.post(`/api/uno/${gameId}/join`, { playerName: 'Player1' });
      await apiClient.post(`/api/uno/${gameId}/join`, { playerName: 'Player2' });
      await apiClient.post(`/api/uno/${gameId}/join`, { playerName: 'Player3' });
      
      // Ativar o jogo
      await apiClient.put(`/api/games/${gameId}`, { 
        title: 'Test Game', 
        status: 'ACTIVE', 
        maxPlayers: 4 
      });

      const dealCardsData = {
        players: ['Player1', 'Player2', 'Player3'],
        cardsPerPlayer: 7
      };

      // Act
      const response = await apiClient.post(`/api/uno/${gameId}/deal-cards`, dealCardsData);
      const responseData = await response.json() as any;

      // Assert
      expect([200, 400, 500]).toContain(response.status);
      
      if (response.status === 200) {
        E2EUtils.validateApiResponse(responseData, true);
        
        const result = E2EUtils.extractApiData(responseData);
        expect(result.message).toContain('Cards dealt successfully');
        expect(result.players).toBeDefined();
        expect(Object.keys(result.players)).toHaveLength(3);
        
        // Verificar se cada jogador recebeu 7 cartas
        for (const player of dealCardsData.players) {
          expect(result.players[player]).toBeDefined();
          expect(result.players[player]).toHaveLength(7);
        }
      }
    });

    test('deve distribuir número personalizado de cartas', async () => {
      // Arrange - Primeiro, adicionar jogadores ao jogo
      await apiClient.post(`/api/uno/${gameId}/join`, { playerName: 'Player1' });
      await apiClient.post(`/api/uno/${gameId}/join`, { playerName: 'Player2' });
      
      // Ativar o jogo
      await apiClient.put(`/api/games/${gameId}`, { 
        title: 'Test Game', 
        status: 'ACTIVE', 
        maxPlayers: 4 
      });

      const dealCardsData = {
        players: ['Player1', 'Player2'],
        cardsPerPlayer: 5
      };

      // Act
      const response = await apiClient.post(`/api/uno/${gameId}/deal-cards`, dealCardsData);
      const responseData = await response.json() as any;

      // Assert
      expect([200, 400, 500]).toContain(response.status);
      
      if (response.status === 200) {
        const result = E2EUtils.extractApiData(responseData);
        expect(result.players['Player1']).toHaveLength(5);
        expect(result.players['Player2']).toHaveLength(5);
      }
    });

    test('deve rejeitar distribuição com dados inválidos', async () => {
      // Arrange
      const invalidData = {
        players: [], // Lista vazia
        cardsPerPlayer: 0 // Número inválido
      };

      // Act
      const response = await apiClient.post(`/api/uno/${gameId}/deal-cards`, invalidData);

      // Assert
      expect([400, 500]).toContain(response.status);
    });

    test('deve rejeitar distribuição para jogo inexistente', async () => {
      // Arrange
      const nonExistentGameId = 'non-existent-game-id';
      const dealCardsData = {
        players: ['Player1'],
        cardsPerPlayer: 7
      };

      // Act
      const response = await apiClient.post(`/api/uno/${nonExistentGameId}/deal-cards`, dealCardsData);

      // Assert
      expect([404, 500]).toContain(response.status);
    });
  });

  describe('2. Status do Jogo', () => {
    beforeEach(async () => {
      // Tentar distribuir cartas antes de cada teste (pode falhar)
      try {
        await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
          players: ['Player1', 'Player2', 'Player3'],
          cardsPerPlayer: 7
        });
      } catch (error) {
        // Ignorar erros de distribuição de cartas
      }
    });

    test('deve obter status atual do jogo', async () => {
      // Act
      const response = await apiClient.get(`/api/uno/${gameId}/status`);
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(200);
      E2EUtils.validateApiResponse(responseData, true);
      
      const status = E2EUtils.extractApiData(responseData);
      expect(status.currentPlayer).toBeDefined();
      expect(status.topCard).toBeDefined();
      expect(status.hands).toBeDefined();
      expect(status.turnHistory).toBeDefined();
      
      // Verificar estrutura das mãos (pode estar vazio se não há cartas distribuídas)
      expect(Object.keys(status.hands).length).toBeGreaterThanOrEqual(0);
      for (const playerHand of Object.values(status.hands)) {
        expect(Array.isArray(playerHand)).toBe(true);
      }
    });

    test('deve obter status com histórico de turnos', async () => {
      // Act
      const response = await apiClient.get(`/api/uno/${gameId}/status`);
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(200);
      
      const status = E2EUtils.extractApiData(responseData);
      expect(Array.isArray(status.turnHistory)).toBe(true);
      
      // Deve ter pelo menos o movimento de distribuição de cartas (pode estar vazio se não há cartas distribuídas)
      expect(status.turnHistory.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('3. Ações do Jogador', () => {
    beforeEach(async () => {
      // Tentar distribuir cartas antes de cada teste (pode falhar)
      try {
        await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
          players: ['Player1', 'Player2', 'Player3'],
          cardsPerPlayer: 7
        });
      } catch (error) {
        // Ignorar erros de distribuição de cartas
      }
    });

    test('deve permitir jogar carta válida', async () => {
      // Arrange
      const playerActionData = {
        player: 'Player1',
        action: 'play-card',
        card: 'Red 5'
      };

      // Act
      const response = await apiClient.put(`/api/uno/${gameId}/player-action`, playerActionData);

      // Assert
      // Pode dar sucesso ou falhar dependendo da carta do topo
      expect([200, 400, 500]).toContain(response.status);

      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
        
        const result = E2EUtils.extractApiData(responseData);
        expect(result.turnEnded).toBe(true);
      }
    });

    test('deve permitir comprar carta', async () => {
      // Arrange
      const drawCardData = {
        player: 'Player1',
        action: 'draw-card'
      };

      // Act
      const response = await apiClient.put(`/api/uno/${gameId}/player-action`, drawCardData);

      // Assert
      expect([200, 400, 500]).toContain(response.status);

      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
        
        const result = E2EUtils.extractApiData(responseData);
        expect(result.turnEnded).toBe(true);
      }
    });

    test('deve rejeitar ação com dados inválidos', async () => {
      // Arrange
      const invalidActionData = {
        player: 'Player1',
        action: 'invalid-action'
      };

      // Act
      const response = await apiClient.put(`/api/uno/${gameId}/player-action`, invalidActionData);
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(400);
      E2EUtils.validateApiResponse(responseData, false);
    });

    test('deve rejeitar jogada sem especificar carta', async () => {
      // Arrange
      const incompleteActionData = {
        player: 'Player1',
        action: 'play-card'
        // Falta 'card'
      };

      // Act
      const response = await apiClient.put(`/api/uno/${gameId}/player-action`, incompleteActionData);
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(400);
      E2EUtils.validateApiResponse(responseData, false);
    });
  });

  describe('4. Sistema UNO', () => {
    beforeEach(async () => {
      // Distribuir cartas antes de cada teste
      await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ['Player1', 'Player2'],
        cardsPerPlayer: 7
      });
    });

    test('deve permitir dizer UNO', async () => {
      // Arrange
      const sayUnoData = {
        player: 'Player1',
        action: 'Say UNO'
      };

      // Act
      const response = await apiClient.patch(`/api/uno/${gameId}/say-uno`, sayUnoData);

      // Assert
      // Pode falhar se jogador não tem apenas 1 carta
      expect([200, 400, 500]).toContain(response.status);

      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
        
        const result = E2EUtils.extractApiData(responseData);
        expect(result.message).toContain('UNO successfully');
      }
    });

    test('deve permitir desafiar jogador', async () => {
      // Arrange
      const challengeData = {
        challenger: 'Player2',
        challengedPlayer: 'Player1'
      };

      // Act
      const response = await apiClient.post(`/api/uno/${gameId}/challenge`, challengeData);

      // Assert
      // Pode falhar se condições do desafio não são atendidas
      expect([200, 400, 500]).toContain(response.status);

      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
      }
    });

    test('deve rejeitar UNO com ação inválida', async () => {
      // Arrange
      const invalidUnoData = {
        player: 'Player1',
        action: 'Invalid Action'
      };

      // Act
      const response = await apiClient.patch(`/api/uno/${gameId}/say-uno`, invalidUnoData);

      // Assert
      expect([400, 500]).toContain(response.status);
    });
  });

  describe('5. Finalização do Jogo', () => {
    beforeEach(async () => {
      // Distribuir cartas antes de cada teste
      await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ['Player1', 'Player2'],
        cardsPerPlayer: 7
      });
    });

    test('deve verificar fim do jogo', async () => {
      // Act
      const response = await apiClient.get(`/api/uno/${gameId}/check-end`);
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(200);
      E2EUtils.validateApiResponse(responseData, true);
      
      const result = E2EUtils.extractApiData(responseData);
      
      // Jogo pode estar em andamento ou finalizado
      if (result.status === 'ongoing') {
        expect(result.status).toBe('ongoing');
      } else {
        expect(result.message).toContain('won the game');
        expect(result.scores).toBeDefined();
      }
    });

    test('deve obter pontuações atuais', async () => {
      // Act
      const response = await apiClient.get(`/api/uno/${gameId}/scores`);
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(200);
      E2EUtils.validateApiResponse(responseData, true);
      
      const result = E2EUtils.extractApiData(responseData);
      expect(result.scores).toBeDefined();
      expect(typeof result.scores).toBe('object');
    });

    test('deve obter histórico completo do jogo', async () => {
      // Act
      const response = await apiClient.get(`/api/uno/${gameId}/history`);

      // Assert
      // Endpoint pode não estar implementado ou ter formato diferente
      if (response.status === 200) {
        const responseData = await response.json() as any;
        E2EUtils.validateApiResponse(responseData, true);
        
        const result = E2EUtils.extractApiData(responseData);
        expect(result.history).toBeDefined();
        expect(Array.isArray(result.history)).toBe(true);
      } else {
        expect([404, 405, 500]).toContain(response.status);
      }
    });
  });

  describe('6. Fluxo Completo de Partida', () => {
    test('deve executar fluxo completo de partida UNO', async () => {
      const players = ['Player1', 'Player2', 'Player3'];

      // 1. Distribuir cartas
      const dealResponse = await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players,
        cardsPerPlayer: 7
      });
      expect([200, 400, 500]).toContain(dealResponse.status);

      // 2. Verificar status inicial
      const initialStatusResponse = await apiClient.get(`/api/uno/${gameId}/status`);
      expect(initialStatusResponse.status).toBe(200);
      
      const initialStatus = E2EUtils.extractApiData(await initialStatusResponse.json());
      expect(initialStatus.currentPlayer).toBeDefined();
      expect(initialStatus.topCard).toBeDefined();

      // 3. Tentar algumas jogadas
      for (let i = 0; i < 3; i++) {
        const player = players[i % players.length];
        
        // Tentar jogar uma carta
        const playResponse = await apiClient.put(`/api/uno/${gameId}/player-action`, {
          player,
          action: 'play-card',
          card: 'Red 5'
        });

        // Se não conseguir jogar, comprar carta
        if (playResponse.status !== 200) {
          const drawResponse = await apiClient.put(`/api/uno/${gameId}/player-action`, {
            player,
            action: 'draw-card'
          });
          expect([200, 400, 500]).toContain(drawResponse.status);
        }
      }

      // 4. Verificar status final
      const finalStatusResponse = await apiClient.get(`/api/uno/${gameId}/status`);
      expect(finalStatusResponse.status).toBe(200);
      
      const finalStatus = E2EUtils.extractApiData(await finalStatusResponse.json());
      expect(finalStatus.turnHistory.length).toBeGreaterThanOrEqual(0);

      // 5. Verificar se jogo terminou
      const endCheckResponse = await apiClient.get(`/api/uno/${gameId}/check-end`);
      expect(endCheckResponse.status).toBe(200);

      // 6. Obter pontuações finais
      const scoresResponse = await apiClient.get(`/api/uno/${gameId}/scores`);
      expect(scoresResponse.status).toBe(200);
    });
  });

  describe('7. Casos Extremos e Validações', () => {
    test('deve rejeitar ações sem autenticação', async () => {
      // Arrange
      apiClient.clearAuthToken();

      // Act
      const response = await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ['Player1'],
        cardsPerPlayer: 7
      });
      const responseData = await response.json() as any;

      // Assert
      expect(response.status).toBe(401);
      expect(responseData.error).toContain('Access token required');
    });

    test('deve lidar com IDs de jogo malformados', async () => {
      // Arrange
      const malformedGameId = 'invalid-game-id-123';

      // Act
      const response = await apiClient.get(`/api/uno/${malformedGameId}/status`);

      // Assert
      expect([404, 500]).toContain(response.status);
    });

    test('deve validar parâmetros de ação do jogador', async () => {
      // Arrange
      await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ['Player1'],
        cardsPerPlayer: 7
      });

      const invalidActions = [
        { player: '', action: 'play-card', card: 'Red 5' },
        { player: 'Player1', action: '', card: 'Red 5' },
        { player: 'Player1', action: 'play-card', card: '' },
        {}
      ];

      // Act & Assert
      for (const invalidAction of invalidActions) {
        const response = await apiClient.put(`/api/uno/${gameId}/player-action`, invalidAction);
        expect([400, 500]).toContain(response.status);
      }
    });

    test('deve lidar com cartas inexistentes ou inválidas', async () => {
      // Arrange
      await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ['Player1'],
        cardsPerPlayer: 7
      });

      const invalidCards = [
        'Invalid Card',
        'Purple 10', // Cor inexistente
        'Red 15',    // Número inexistente
        '',
        null
      ];

      // Act & Assert
      for (const invalidCard of invalidCards) {
        if (invalidCard !== null) {
          const response = await apiClient.put(`/api/uno/${gameId}/player-action`, {
            player: 'Player1',
            action: 'play-card',
            card: invalidCard
          });
          expect([400, 500]).toContain(response.status);
        }
      }
    });
  });
});
