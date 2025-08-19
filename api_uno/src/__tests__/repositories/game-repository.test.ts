import { GameRepository } from '../../repositories/gameRepository';

// Mock do prisma client
jest.mock('../../database/client', () => ({
  prisma: {
    game: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findMany: jest.fn(),
    },
    score: {
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      findMany: jest.fn(),
    },
    gameState: {
      create: jest.fn(),
      deleteMany: jest.fn(),
      update: jest.fn(),
    },
    card: {
      deleteMany: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      createMany: jest.fn(),
    },
    playedCard: {
      create: jest.fn(),
    }
  }
}));

import { prisma } from '../../database/client';
const mockPrisma = prisma as any;

describe('GameRepository', () => {
  let gameRepository: GameRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    gameRepository = new GameRepository();
  });

  describe('create', () => {
    it('deve criar um jogo com sucesso', async () => {
      const gameData = {
        title: 'Test Game',
        status: 'WAITING' as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: 'CLOCKWISE' as const,
        topCardId: null,
        updatedAt: new Date()
      };

      const createdGame = {
        id: 'game123',
        ...gameData,
        createdAt: new Date()
      };

      mockPrisma.game.create.mockResolvedValue(createdGame);

      const result = await gameRepository.create(gameData);

      expect(mockPrisma.game.create).toHaveBeenCalledWith({
        data: {
          title: gameData.title,
          status: gameData.status,
          maxPlayers: gameData.maxPlayers
        }
      });
      expect(result).toEqual(createdGame);
    });

    it('deve propagar erro do prisma ao criar jogo', async () => {
      const gameData = {
        title: 'Test Game',
        status: 'WAITING' as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: 'CLOCKWISE' as const,
        topCardId: null,
        updatedAt: new Date()
      };

      mockPrisma.game.create.mockRejectedValue(new Error('Database error'));

      await expect(gameRepository.create(gameData)).rejects.toThrow('Database error');

      expect(mockPrisma.game.create).toHaveBeenCalledWith({
        data: {
          title: gameData.title,
          status: gameData.status,
          maxPlayers: gameData.maxPlayers
        }
      });
    });
  });

  describe('findById', () => {
    it('deve retornar jogo quando encontrado', async () => {
      const gameId = 'game123';
      const game = {
        id: gameId,
        title: 'Test Game',
        status: 'WAITING' as const,
        maxPlayers: 4,
        currentTurn: 0,
        direction: 'CLOCKWISE' as const,
        topCardId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        cards: [],
        scores: []
      };

      mockPrisma.game.findUnique.mockResolvedValue(game);

      const result = await gameRepository.findById(gameId);

      expect(mockPrisma.game.findUnique).toHaveBeenCalledWith({
        where: { id: gameId },
        include: {
          cards: true,
          scores: {
            include: {
              player: true
            }
          }
        }
      });
      expect(result).toEqual(game);
    });

    it('deve retornar null quando jogo não encontrado', async () => {
      const gameId = 'nonexistent-game';

      mockPrisma.game.findUnique.mockResolvedValue(null);

      const result = await gameRepository.findById(gameId);

      expect(mockPrisma.game.findUnique).toHaveBeenCalledWith({
        where: { id: gameId },
        include: {
          cards: true,
          scores: {
            include: {
              player: true
            }
          }
        }
      });
      expect(result).toBeNull();
    });

    it('deve propagar erro do prisma', async () => {
      const gameId = 'game123';

      mockPrisma.game.findUnique.mockRejectedValue(new Error('Database error'));

      await expect(gameRepository.findById(gameId)).rejects.toThrow('Database error');

      expect(mockPrisma.game.findUnique).toHaveBeenCalledWith({
        where: { id: gameId },
        include: {
          cards: true,
          scores: {
            include: {
              player: true
            }
          }
        }
      });
    });
  });

  describe('update', () => {
    it('deve atualizar jogo com sucesso', async () => {
      const gameId = 'game123';
      const updateData = {
        title: 'Updated Game',
        status: 'ACTIVE' as const,
        maxPlayers: 6,
        currentTurn: 1,
        direction: 'COUNTERCLOCKWISE' as const,
        topCardId: 'card123',
        updatedAt: new Date()
      };

      const updatedGame = {
        id: gameId,
        ...updateData,
        createdAt: new Date()
      };

      mockPrisma.game.update.mockResolvedValue(updatedGame);

      const result = await gameRepository.update(gameId, updateData);

      expect(mockPrisma.game.update).toHaveBeenCalledWith({
        where: { id: gameId },
        data: {
          title: updateData.title,
          status: updateData.status,
          maxPlayers: updateData.maxPlayers
        }
      });
      expect(result).toEqual(updatedGame);
    });

    it('deve propagar erro do prisma ao atualizar', async () => {
      const gameId = 'game123';
      const updateData = {
        title: 'Updated Game',
        status: 'ACTIVE' as const,
        maxPlayers: 6,
        currentTurn: 1,
        direction: 'COUNTERCLOCKWISE' as const,
        topCardId: 'card123',
        updatedAt: new Date()
      };

      mockPrisma.game.update.mockRejectedValue(new Error('Game not found'));

      await expect(gameRepository.update(gameId, updateData)).rejects.toThrow('Game not found');

      expect(mockPrisma.game.update).toHaveBeenCalledWith({
        where: { id: gameId },
        data: {
          title: updateData.title,
          status: updateData.status,
          maxPlayers: updateData.maxPlayers
        }
      });
    });
  });

  describe('delete', () => {
    it('deve deletar jogo com sucesso', async () => {
      const gameId = 'game123';

      mockPrisma.game.delete.mockResolvedValue({
        id: gameId,
        title: 'Test Game',
        status: 'WAITING',
        maxPlayers: 4,
        currentTurn: 0,
        direction: 'CLOCKWISE',
        topCardId: null,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await gameRepository.delete(gameId);

      expect(mockPrisma.game.delete).toHaveBeenCalledWith({
        where: { id: gameId }
      });
    });

    it('deve propagar erro do prisma ao deletar', async () => {
      const gameId = 'game123';

      mockPrisma.game.delete.mockRejectedValue(new Error('Game not found'));

      await expect(gameRepository.delete(gameId)).rejects.toThrow('Game not found');

      expect(mockPrisma.game.delete).toHaveBeenCalledWith({
        where: { id: gameId }
      });
    });
  });

  describe('findAll', () => {
    it('deve retornar todos os jogos', async () => {
      const games = [
        {
          id: 'game1',
          title: 'Game 1',
          status: 'WAITING' as const,
          maxPlayers: 4,
          currentTurn: 0,
          direction: 'CLOCKWISE' as const,
          topCardId: null,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'game2',
          title: 'Game 2',
          status: 'ACTIVE' as const,
          maxPlayers: 6,
          currentTurn: 1,
          direction: 'COUNTERCLOCKWISE' as const,
          topCardId: 'card123',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockPrisma.game.findMany.mockResolvedValue(games);

      const result = await gameRepository.findAll();

      expect(mockPrisma.game.findMany).toHaveBeenCalledWith();
      expect(result).toEqual(games);
    });

    it('deve retornar array vazio quando não há jogos', async () => {
      mockPrisma.game.findMany.mockResolvedValue([]);

      const result = await gameRepository.findAll();

      expect(mockPrisma.game.findMany).toHaveBeenCalledWith();
      expect(result).toEqual([]);
    });

    it('deve propagar erro do prisma', async () => {
      mockPrisma.game.findMany.mockRejectedValue(new Error('Database error'));

      await expect(gameRepository.findAll()).rejects.toThrow('Database error');

      expect(mockPrisma.game.findMany).toHaveBeenCalledWith();
    });
  });

  describe('UNO Game Functions', () => {
    describe('joinGame', () => {
      it('deve permitir jogador entrar em jogo válido', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockGame = {
          id: gameId,
          status: 'WAITING',
          maxPlayers: 4,
          scores: [{ playerId: 'player1' }] // 1 jogador já no jogo
        };

        const mockScore = {
          id: 'score123',
          playerId,
          gameId,
          score: 0,
          position: 1,
          player: { id: playerId, name: 'Test Player' }
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);
        mockPrisma.score.findUnique.mockResolvedValue(null); // Jogador não está no jogo
        mockPrisma.score.create.mockResolvedValue(mockScore);
        mockPrisma.gameState.create.mockResolvedValue({});

        const result = await gameRepository.joinGame(gameId, playerId);

        expect(mockPrisma.game.findUnique).toHaveBeenCalledWith({
          where: { id: gameId },
          include: { scores: true }
        });
        expect(mockPrisma.score.create).toHaveBeenCalledWith({
          data: {
            playerId,
            gameId,
            score: 0,
            position: 1
          },
          include: { player: true }
        });
        expect(mockPrisma.gameState.create).toHaveBeenCalledWith({
          data: {
            gameId,
            playerId,
            handSize: 0
          }
        });
        expect(result).toEqual(mockScore);
      });

      it('deve rejeitar quando jogo não existe', async () => {
        const gameId = 'nonexistent';
        const playerId = 'player123';

        mockPrisma.game.findUnique.mockResolvedValue(null);

        await expect(gameRepository.joinGame(gameId, playerId))
          .rejects.toThrow('Jogo não encontrado');
      });

      it('deve rejeitar quando jogo está finalizado', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockGame = {
          id: gameId,
          status: 'FINISHED',
          maxPlayers: 4,
          scores: []
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        await expect(gameRepository.joinGame(gameId, playerId))
          .rejects.toThrow('Não é possível juntar-se a um jogo finalizado');
      });

      it('deve rejeitar quando jogo está cheio', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockGame = {
          id: gameId,
          status: 'WAITING',
          maxPlayers: 2,
          scores: [{ playerId: 'player1' }, { playerId: 'player2' }] // Jogo cheio
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        await expect(gameRepository.joinGame(gameId, playerId))
          .rejects.toThrow('Jogo já está cheio');
      });

      it('deve rejeitar quando jogador já está no jogo', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockGame = {
          id: gameId,
          status: 'WAITING',
          maxPlayers: 4,
          scores: [{ playerId: 'player1' }]
        };

        const existingScore = { id: 'score123', playerId, gameId };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);
        mockPrisma.score.findUnique.mockResolvedValue(existingScore);

        await expect(gameRepository.joinGame(gameId, playerId))
          .rejects.toThrow('Jogador já está no jogo');
      });
    });

    describe('startGame', () => {
      it('deve iniciar jogo com jogadores suficientes', async () => {
        const gameId = 'game123';
        
        const mockGame = {
          id: gameId,
          status: 'WAITING',
          scores: [{ playerId: 'player1' }, { playerId: 'player2' }]
        };

        const mockUpdatedGame = {
          id: gameId,
          status: 'ACTIVE',
          scores: [
            { playerId: 'player1', player: { name: 'Player 1' } },
            { playerId: 'player2', player: { name: 'Player 2' } }
          ]
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);
        mockPrisma.game.update.mockResolvedValue(mockUpdatedGame);
        
        // Mock dealInitialCards method
        jest.spyOn(gameRepository as any, 'dealInitialCards').mockResolvedValue(undefined);

        const result = await gameRepository.startGame(gameId);

        expect(mockPrisma.game.update).toHaveBeenCalledWith({
          where: { id: gameId },
          data: { status: 'ACTIVE' },
          include: { scores: { include: { player: true } } }
        });
        expect(result).toEqual(mockUpdatedGame);
      });

      it('deve rejeitar quando jogo não existe', async () => {
        const gameId = 'nonexistent';

        mockPrisma.game.findUnique.mockResolvedValue(null);

        await expect(gameRepository.startGame(gameId))
          .rejects.toThrow('Jogo não encontrado');
      });

      it('deve rejeitar quando não há jogadores suficientes', async () => {
        const gameId = 'game123';
        
        const mockGame = {
          id: gameId,
          status: 'WAITING',
          scores: [{ playerId: 'player1' }] // Apenas 1 jogador
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        await expect(gameRepository.startGame(gameId))
          .rejects.toThrow('Mínimo de 2 jogadores necessário para iniciar');
      });

      it('deve rejeitar quando jogo já foi iniciado', async () => {
        const gameId = 'game123';
        
        const mockGame = {
          id: gameId,
          status: 'ACTIVE', // Jogo já ativo
          scores: [{ playerId: 'player1' }, { playerId: 'player2' }]
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        await expect(gameRepository.startGame(gameId))
          .rejects.toThrow('Jogo já foi iniciado');
      });
    });

    describe('leaveGame', () => {
      it('deve permitir jogador sair do jogo', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockScore = { id: 'score123', playerId, gameId };

        mockPrisma.score.findUnique.mockResolvedValue(mockScore);
        mockPrisma.card.deleteMany.mockResolvedValue({ count: 5 });
        mockPrisma.gameState.deleteMany.mockResolvedValue({ count: 1 });
        mockPrisma.score.delete.mockResolvedValue(mockScore);
        mockPrisma.score.count.mockResolvedValue(1); // Ainda há jogadores

        const result = await gameRepository.leaveGame(gameId, playerId);

        expect(mockPrisma.score.findUnique).toHaveBeenCalledWith({
          where: {
            playerId_gameId: { playerId, gameId }
          }
        });
        expect(mockPrisma.card.deleteMany).toHaveBeenCalledWith({
          where: { gameId, playerId }
        });
        expect(mockPrisma.gameState.deleteMany).toHaveBeenCalledWith({
          where: { gameId, playerId }
        });
        expect(mockPrisma.score.delete).toHaveBeenCalledWith({
          where: {
            playerId_gameId: { playerId, gameId }
          }
        });
        expect(result).toEqual({ message: 'Jogador removido do jogo' });
      });

      it('deve cancelar jogo quando último jogador sai', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockScore = { id: 'score123', playerId, gameId };

        mockPrisma.score.findUnique.mockResolvedValue(mockScore);
        mockPrisma.card.deleteMany.mockResolvedValue({ count: 5 });
        mockPrisma.gameState.deleteMany.mockResolvedValue({ count: 1 });
        mockPrisma.score.delete.mockResolvedValue(mockScore);
        mockPrisma.score.count.mockResolvedValue(0); // Nenhum jogador restante
        mockPrisma.game.update.mockResolvedValue({});

        const result = await gameRepository.leaveGame(gameId, playerId);

        expect(mockPrisma.game.update).toHaveBeenCalledWith({
          where: { id: gameId },
          data: { status: 'CANCELLED' }
        });
        expect(result).toEqual({ message: 'Jogador removido do jogo' });
      });

      it('deve rejeitar quando jogador não está no jogo', async () => {
        const gameId = 'game123';
        const playerId = 'player123';

        mockPrisma.score.findUnique.mockResolvedValue(null);

        await expect(gameRepository.leaveGame(gameId, playerId))
          .rejects.toThrow('Jogador não está no jogo');
      });
    });
  });

  describe('Game State Functions', () => {
    describe('endGame', () => {
      it('deve finalizar jogo com sucesso', async () => {
        const gameId = 'game123';
        const winnerId = 'player123';
        
        const mockUpdatedGame = {
          id: gameId,
          status: 'FINISHED',
          scores: [
            { playerId: 'player123', player: { name: 'Winner' } },
            { playerId: 'player456', player: { name: 'Loser' } }
          ]
        };

        mockPrisma.game.update.mockResolvedValue(mockUpdatedGame);

        const result = await gameRepository.endGame(gameId, winnerId);

        expect(mockPrisma.game.update).toHaveBeenCalledWith({
          where: { id: gameId },
          data: {
            status: 'FINISHED',
            updatedAt: expect.any(Date)
          },
          include: {
            scores: {
              include: { player: true },
              orderBy: { score: 'asc' }
            }
          }
        });
        expect(result).toEqual(mockUpdatedGame);
      });
    });

    describe('getGameState', () => {
      it('deve retornar estado do jogo', async () => {
        const gameId = 'game123';
        
        const mockGame = {
          id: gameId,
          status: 'ACTIVE',
          scores: [
            { playerId: 'player123', player: { name: 'Player 1' } }
          ],
          cards: [
            { id: 'card123', position: 'DISCARD', createdAt: new Date() }
          ],
          gameStates: [
            { playerId: 'player123', handSize: 5 }
          ]
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        const result = await gameRepository.getGameState(gameId);

        expect(mockPrisma.game.findUnique).toHaveBeenCalledWith({
          where: { id: gameId },
          include: {
            scores: { include: { player: true } },
            cards: {
              where: { position: 'DISCARD' },
              orderBy: { createdAt: 'desc' },
              take: 1
            },
            gameStates: { include: { player: true } }
          }
        });
        expect(result.game).toEqual(mockGame);
        expect(result.playerCount).toBe(1);
        expect(result.isActive).toBe(true);
        expect(result.topCard).toEqual(mockGame.cards[0]);
      });

      it('deve rejeitar quando jogo não existe', async () => {
        const gameId = 'nonexistent';

        mockPrisma.game.findUnique.mockResolvedValue(null);

        await expect(gameRepository.getGameState(gameId))
          .rejects.toThrow('Jogo não encontrado');
      });
    });

    describe('getCurrentPlayer', () => {
      it('deve retornar jogador atual', async () => {
        const gameId = 'game123';
        
        const mockGame = {
          id: gameId,
          currentTurn: 0,
          scores: [
            { playerId: 'player123', player: { name: 'Player 1' } },
            { playerId: 'player456', player: { name: 'Player 2' } }
          ]
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        const result = await gameRepository.getCurrentPlayer(gameId);

        expect(result).toEqual(mockGame.scores[0]?.player);
      });

      it('deve rejeitar quando não há jogadores', async () => {
        const gameId = 'game123';
        
        const mockGame = {
          id: gameId,
          currentTurn: 0,
          scores: []
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        await expect(gameRepository.getCurrentPlayer(gameId))
          .rejects.toThrow('Nenhum jogador encontrado no jogo');
      });
    });

    describe('drawCard', () => {
      it('deve permitir jogador comprar carta no seu turno', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockGame = {
          id: gameId,
          status: 'ACTIVE',
          currentTurn: 0,
          scores: [
            { playerId: 'player123' },
            { playerId: 'player456' }
          ]
        };

        const mockCard = {
          id: 'card123',
          gameId,
          playerId: null,
          position: 'DECK'
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);
        mockPrisma.card.findMany.mockResolvedValue([mockCard]);
        mockPrisma.card.findFirst.mockResolvedValue(mockCard);
        mockPrisma.card.update.mockResolvedValue({ ...mockCard, playerId, position: 'HAND' });
        mockPrisma.gameState.update.mockResolvedValue({});

        const result = await gameRepository.drawCard(gameId, playerId);

        expect(mockPrisma.card.update).toHaveBeenCalledWith({
          where: { id: mockCard.id },
          data: {
            playerId,
            position: 'HAND'
          }
        });
        expect(result).toEqual({ ...mockCard, playerId, position: 'HAND' });
      });

      it('deve rejeitar quando jogo não está ativo', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockGame = {
          id: gameId,
          status: 'WAITING',
          currentTurn: 0,
          scores: [{ playerId: 'player123' }]
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        await expect(gameRepository.drawCard(gameId, playerId))
          .rejects.toThrow('Jogo não está ativo');
      });

      it('deve rejeitar quando não é o turno do jogador', async () => {
        const gameId = 'game123';
        const playerId = 'player456';
        
        const mockGame = {
          id: gameId,
          status: 'ACTIVE',
          currentTurn: 0,
          scores: [
            { playerId: 'player123' },
            { playerId: 'player456' }
          ]
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        await expect(gameRepository.drawCard(gameId, playerId))
          .rejects.toThrow('Não é o seu turno');
      });
    });

    describe('getCurrentScores', () => {
      it('deve retornar pontuações atuais', async () => {
        const gameId = 'game123';
        
        const mockScores = [
          {
            playerId: 'player123',
            player: { name: 'Player 1' },
            score: 100,
            position: 1
          },
          {
            playerId: 'player456',
            player: { name: 'Player 2' },
            score: 50,
            position: 2
          }
        ];

        mockPrisma.score.findMany.mockResolvedValue(mockScores);

        const result = await gameRepository.getCurrentScores(gameId);

        expect(mockPrisma.score.findMany).toHaveBeenCalledWith({
          where: { gameId },
          include: { player: true },
          orderBy: { score: 'desc' }
        });
        expect(result).toHaveLength(2);
        expect(result[0]?.playerName).toBe('Player 1');
        expect(result[0]?.score).toBe(100);
      });
    });

    describe('playCard', () => {
      it('deve permitir jogador jogar carta no seu turno', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        const cardId = 'card123';
        
        const mockGame = {
          id: gameId,
          status: 'ACTIVE',
          currentTurn: 0,
          scores: [
            { playerId: 'player123' },
            { playerId: 'player456' }
          ]
        };

        const mockCard = {
          id: cardId,
          gameId,
          playerId,
          position: 'HAND'
        };

        mockPrisma.card.findFirst.mockResolvedValue(mockCard);
        mockPrisma.game.findUnique.mockResolvedValue(mockGame);
        mockPrisma.card.update.mockResolvedValue({ ...mockCard, position: 'DISCARD' });
        mockPrisma.playedCard.create.mockResolvedValue({});
        mockPrisma.gameState.update.mockResolvedValue({});
        mockPrisma.game.update.mockResolvedValue({});

        const result = await gameRepository.playCard(gameId, playerId, cardId);

        expect(mockPrisma.card.update).toHaveBeenCalledWith({
          where: { id: cardId },
          data: {
            position: 'DISCARD',
            playerId: null
          }
        });
        expect(result.message).toBe('Carta jogada com sucesso');
      });

      it('deve rejeitar quando carta não está na mão do jogador', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        const cardId = 'card123';

        mockPrisma.card.findFirst.mockResolvedValue(null);

        await expect(gameRepository.playCard(gameId, playerId, cardId))
          .rejects.toThrow('Carta não encontrada na mão do jogador');
      });
    });

    describe('getPlayerHand', () => {
      it('deve retornar cartas na mão do jogador', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockCards = [
          { id: 'card1', color: 'RED', value: 'ONE' },
          { id: 'card2', color: 'BLUE', value: 'TWO' }
        ];

        mockPrisma.card.findMany.mockResolvedValue(mockCards);

        const result = await gameRepository.getPlayerHand(gameId, playerId);

        expect(mockPrisma.card.findMany).toHaveBeenCalledWith({
          where: {
            gameId,
            playerId,
            position: 'HAND'
          },
          orderBy: { createdAt: 'asc' }
        });
        expect(result).toEqual(mockCards);
      });
    });

    describe('getGamePlayers', () => {
      it('deve retornar jogadores do jogo com informações completas', async () => {
        const gameId = 'game123';
        
        const mockScores = [
          {
            playerId: 'player123',
            player: { id: 'player123', name: 'Player 1' },
            score: 100,
            position: 1,
            createdAt: new Date('2024-01-01')
          },
          {
            playerId: 'player456',
            player: { id: 'player456', name: 'Player 2' },
            score: 50,
            position: 2,
            createdAt: new Date('2024-01-02')
          }
        ];

        mockPrisma.score.findMany.mockResolvedValue(mockScores);

        const result = await gameRepository.getGamePlayers(gameId);

        expect(mockPrisma.score.findMany).toHaveBeenCalledWith({
          where: { gameId },
          include: {
            player: true,
            game: {
              include: {
                gameStates: {
                  where: { playerId: { in: [] } }
                }
              }
            }
          },
          orderBy: { position: 'asc' }
        });
        expect(result).toHaveLength(2);
        expect(result[0]?.id).toBe('player123');
        expect(result[0]?.name).toBe('Player 1');
        expect(result[0]?.score).toBe(100);
        expect(result[0]?.position).toBe(1);
        expect(result[0]?.joinedAt).toEqual(new Date('2024-01-01'));
      });
    });

    describe('drawCard - Edge Cases', () => {
      it('deve embaralhar deck quando não há cartas disponíveis', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockGame = {
          id: gameId,
          status: 'ACTIVE',
          currentTurn: 0,
          scores: [{ playerId: 'player123' }]
        };

        const mockCard = {
          id: 'card123',
          gameId,
          playerId: null,
          position: 'DECK'
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);
        mockPrisma.card.findMany.mockResolvedValueOnce([]); // Primeira chamada: deck vazio
        mockPrisma.card.findMany.mockResolvedValueOnce([mockCard]); // Segunda chamada: após reshuffle
        mockPrisma.card.findFirst.mockResolvedValue(mockCard);
        mockPrisma.card.update.mockResolvedValue({ ...mockCard, playerId, position: 'HAND' });
        mockPrisma.gameState.update.mockResolvedValue({});

        // Mock da função privada reshuffleDeck
        const reshuffleSpy = jest.spyOn(gameRepository as any, 'reshuffleDeck').mockResolvedValue(undefined);

        const result = await gameRepository.drawCard(gameId, playerId);

        expect(reshuffleSpy).toHaveBeenCalledWith(gameId);
        expect(result).toEqual({ ...mockCard, playerId, position: 'HAND' });
      });

      it('deve rejeitar quando não há cartas após reshuffle', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockGame = {
          id: gameId,
          status: 'ACTIVE',
          currentTurn: 0,
          scores: [{ playerId: 'player123' }]
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);
        mockPrisma.card.findMany.mockResolvedValue([]); // Deck sempre vazio
        mockPrisma.card.findFirst.mockResolvedValue(null); // Nenhuma carta disponível

        // Mock da função privada reshuffleDeck
        jest.spyOn(gameRepository as any, 'reshuffleDeck').mockResolvedValue(undefined);

        await expect(gameRepository.drawCard(gameId, playerId))
          .rejects.toThrow('Não há cartas disponíveis para comprar');
      });
    });

    describe('playCard - Edge Cases', () => {
      it('deve rejeitar quando jogo não está ativo', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        const cardId = 'card123';
        
        const mockCard = {
          id: cardId,
          gameId,
          playerId,
          position: 'HAND'
        };

        const mockGame = {
          id: gameId,
          status: 'WAITING', // Jogo não ativo
          currentTurn: 0,
          scores: [{ playerId: 'player123' }]
        };

        mockPrisma.card.findFirst.mockResolvedValue(mockCard);
        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        await expect(gameRepository.playCard(gameId, playerId, cardId))
          .rejects.toThrow('Jogo não está ativo');
      });

      it('deve rejeitar quando não é o turno do jogador', async () => {
        const gameId = 'game123';
        const playerId = 'player456'; // Jogador diferente
        const cardId = 'card123';
        
        const mockCard = {
          id: cardId,
          gameId,
          playerId: 'player456',
          position: 'HAND'
        };

        const mockGame = {
          id: gameId,
          status: 'ACTIVE',
          currentTurn: 0, // Turno do player123
          scores: [
            { playerId: 'player123' },
            { playerId: 'player456' }
          ]
        };

        mockPrisma.card.findFirst.mockResolvedValue(mockCard);
        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        await expect(gameRepository.playCard(gameId, playerId, cardId))
          .rejects.toThrow('Não é o seu turno');
      });
    });

    describe('startGame - Edge Cases', () => {
      it('deve rejeitar quando jogo não existe', async () => {
        const gameId = 'nonexistent';

        mockPrisma.game.findUnique.mockResolvedValue(null);

        await expect(gameRepository.startGame(gameId))
          .rejects.toThrow('Jogo não encontrado');
      });

      it('deve rejeitar quando jogo já foi iniciado', async () => {
        const gameId = 'game123';
        
        const mockGame = {
          id: gameId,
          status: 'ACTIVE', // Jogo já ativo
          scores: [
            { playerId: 'player1' },
            { playerId: 'player2' }
          ]
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        await expect(gameRepository.startGame(gameId))
          .rejects.toThrow('Jogo já foi iniciado');
      });
    });

    describe('joinGame - Edge Cases', () => {
      it('deve rejeitar quando jogo não existe', async () => {
        const gameId = 'nonexistent';
        const playerId = 'player123';

        mockPrisma.game.findUnique.mockResolvedValue(null);

        await expect(gameRepository.joinGame(gameId, playerId))
          .rejects.toThrow('Jogo não encontrado');
      });

      it('deve rejeitar quando jogo está finalizado', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockGame = {
          id: gameId,
          status: 'FINISHED', // Jogo finalizado
          maxPlayers: 4,
          scores: [
            { playerId: 'player1' },
            { playerId: 'player2' }
          ]
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        await expect(gameRepository.joinGame(gameId, playerId))
          .rejects.toThrow('Não é possível juntar-se a um jogo finalizado');
      });

      it('deve rejeitar quando jogo está cheio', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockGame = {
          id: gameId,
          status: 'WAITING',
          maxPlayers: 2, // Máximo 2 jogadores
          scores: [
            { playerId: 'player1' },
            { playerId: 'player2' } // Já tem 2 jogadores
          ]
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);

        await expect(gameRepository.joinGame(gameId, playerId))
          .rejects.toThrow('Jogo já está cheio');
      });

      it('deve rejeitar quando jogador já está no jogo', async () => {
        const gameId = 'game123';
        const playerId = 'player123';
        
        const mockGame = {
          id: gameId,
          status: 'WAITING',
          maxPlayers: 4,
          scores: [
            { playerId: 'player123' }, // Jogador já está no jogo
            { playerId: 'player2' }
          ]
        };

        const mockExistingScore = {
          id: 'score123',
          playerId: 'player123',
          gameId: 'game123'
        };

        mockPrisma.game.findUnique.mockResolvedValue(mockGame);
        mockPrisma.score.findUnique.mockResolvedValue(mockExistingScore);

        await expect(gameRepository.joinGame(gameId, playerId))
          .rejects.toThrow('Jogador já está no jogo');
      });
    });

    describe('leaveGame - Edge Cases', () => {
      it('deve rejeitar quando jogador não está no jogo', async () => {
        const gameId = 'game123';
        const playerId = 'player123';

        mockPrisma.score.findUnique.mockResolvedValue(null);

        await expect(gameRepository.leaveGame(gameId, playerId))
          .rejects.toThrow('Jogador não está no jogo');
      });
    });
  });
});
