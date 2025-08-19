import { PlayerService } from '../../services/playerService';
import { PlayerRepository } from '../../repositories/playerRepository';
import { Player } from '../../types';

// Mock do PlayerRepository
jest.mock('../../repositories/playerRepository');
const mockPlayerRepository = PlayerRepository as jest.MockedClass<typeof PlayerRepository>;

describe('PlayerService', () => {
  let playerService: PlayerService;
  let mockRepository: jest.Mocked<PlayerRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    playerService = new PlayerService();
    mockRepository = playerService['playerRepository'] as any;
  });

  describe('createPlayer', () => {
    it('deve criar um jogador com sucesso', async () => {
      const playerData: Omit<Player, 'id' | 'createdAt'> = {
        name: 'Test Player',
        age: 25,
        email: 'test@email.com',
        username: 'testplayer',
        password: 'password123'
      };

      const createdPlayer: Player = {
        id: '1',
        ...playerData,
        createdAt: new Date()
      };

      mockRepository.create.mockResolvedValue(createdPlayer);

      const result = await playerService.createPlayer(playerData);

      expect(mockRepository.create).toHaveBeenCalledWith(playerData);
      expect(result).toEqual(createdPlayer);
    });
  });

  describe('getPlayerById', () => {
    it('deve retornar jogador por ID', async () => {
      const playerId = '1';
      const player: Player = {
        id: '1',
        name: 'Test Player',
        age: 25,
        email: 'test@email.com',
        username: 'testplayer',
        createdAt: new Date()
      };

      mockRepository.findById.mockResolvedValue(player);

      const result = await playerService.getPlayerById(playerId);

      expect(mockRepository.findById).toHaveBeenCalledWith(playerId);
      expect(result).toEqual(player);
    });

    it('deve retornar null se jogador não existir', async () => {
      const playerId = '999';

      mockRepository.findById.mockResolvedValue(null);

      const result = await playerService.getPlayerById(playerId);

      expect(mockRepository.findById).toHaveBeenCalledWith(playerId);
      expect(result).toBeNull();
    });
  });

  describe('updatePlayer', () => {
    it('deve atualizar jogador com sucesso', async () => {
      const playerId = '1';
      const updateData: Omit<Player, 'id' | 'createdAt'> = {
        name: 'Updated Player',
        age: 26,
        email: 'updated@email.com',
        username: 'updatedplayer'
      };

      const updatedPlayer: Player = {
        id: '1',
        ...updateData,
        createdAt: new Date()
      };

      mockRepository.update.mockResolvedValue(updatedPlayer);

      const result = await playerService.updatePlayer(playerId, updateData);

      expect(mockRepository.update).toHaveBeenCalledWith(playerId, updateData);
      expect(result).toEqual(updatedPlayer);
    });
  });

  describe('deletePlayer', () => {
    it('deve deletar jogador com sucesso', async () => {
      const playerId = '1';

      mockRepository.delete.mockResolvedValue(undefined);

      await playerService.deletePlayer(playerId);

      expect(mockRepository.delete).toHaveBeenCalledWith(playerId);
    });
  });

  describe('getAllPlayers', () => {
    it('deve retornar todos os jogadores', async () => {
      const players: Player[] = [
        {
          id: '1',
          name: 'Player 1',
          age: 25,
          email: 'player1@email.com',
          username: 'player1',
          createdAt: new Date()
        },
        {
          id: '2',
          name: 'Player 2',
          age: 30,
          email: 'player2@email.com',
          username: 'player2',
          createdAt: new Date()
        }
      ];

      mockRepository.findAll.mockResolvedValue(players);

      const result = await playerService.getAllPlayers();

      expect(mockRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(players);
    });

    it('deve retornar array vazio se não houver jogadores', async () => {
      mockRepository.findAll.mockResolvedValue([]);

      const result = await playerService.getAllPlayers();

      expect(mockRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });
}); 