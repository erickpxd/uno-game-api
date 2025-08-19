import { PlayerRepository } from '../../repositories/playerRepository';

// Mock do prisma client
jest.mock('../../database/client', () => ({
  prisma: {
    player: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findMany: jest.fn(),
    }
  }
}));

import { prisma } from '../../database/client';
const mockPrisma = prisma as any;

describe('PlayerRepository', () => {
  let playerRepository: PlayerRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    playerRepository = new PlayerRepository();
  });

  describe('create', () => {
    it('deve criar um jogador com sucesso', async () => {
      const playerData = {
        name: 'João Silva',
        age: 25,
        email: 'JOAO@EMAIL.COM'
      };

      const createdPlayer = {
        id: 'player123',
        name: 'João Silva',
        age: 25,
        email: 'joao@email.com',
        username: '',
        password: '',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.player.create.mockResolvedValue(createdPlayer);

      const result = await playerRepository.create(playerData);

      expect(mockPrisma.player.create).toHaveBeenCalledWith({
        data: {
          name: 'João Silva',
          age: 25,
          email: 'joao@email.com', // Deve converter para lowercase
          username: '',
          password: ''
        }
      });
      expect(result).toEqual(createdPlayer);
    });

    it('deve converter email para lowercase', async () => {
      const playerData = {
        name: 'Maria Santos',
        age: 30,
        email: 'MARIA.SANTOS@GMAIL.COM'
      };

      const createdPlayer = {
        id: 'player456',
        name: 'Maria Santos',
        age: 30,
        email: 'maria.santos@gmail.com',
        username: '',
        password: '',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.player.create.mockResolvedValue(createdPlayer);

      await playerRepository.create(playerData);

      expect(mockPrisma.player.create).toHaveBeenCalledWith({
        data: {
          name: 'Maria Santos',
          age: 30,
          email: 'maria.santos@gmail.com',
          username: '',
          password: ''
        }
      });
    });

    it('deve propagar erro do prisma', async () => {
      const playerData = {
        name: 'Test Player',
        age: 25,
        email: 'test@email.com'
      };

      mockPrisma.player.create.mockRejectedValue(new Error('Database error'));

      await expect(playerRepository.create(playerData)).rejects.toThrow('Database error');
    });
  });

  describe('findById', () => {
    it('deve retornar jogador quando encontrado', async () => {
      const playerId = 'player123';
      const player = {
        id: playerId,
        name: 'João Silva',
        age: 25,
        email: 'joao@email.com',
        username: 'joao123',
        password: 'hashedPassword',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.player.findUnique.mockResolvedValue(player);

      const result = await playerRepository.findById(playerId);

      expect(mockPrisma.player.findUnique).toHaveBeenCalledWith({
        where: { id: playerId }
      });
      expect(result).toEqual(player);
    });

    it('deve retornar null quando jogador não encontrado', async () => {
      const playerId = 'nonexistent-player';

      mockPrisma.player.findUnique.mockResolvedValue(null);

      const result = await playerRepository.findById(playerId);

      expect(mockPrisma.player.findUnique).toHaveBeenCalledWith({
        where: { id: playerId }
      });
      expect(result).toBeNull();
    });

    it('deve propagar erro do prisma', async () => {
      const playerId = 'player123';

      mockPrisma.player.findUnique.mockRejectedValue(new Error('Database error'));

      await expect(playerRepository.findById(playerId)).rejects.toThrow('Database error');
    });
  });

  describe('update', () => {
    it('deve atualizar jogador com todos os campos', async () => {
      const playerId = 'player123';
      const updateData = {
        name: 'João Silva Atualizado',
        age: 26,
        email: 'JOAO.NOVO@EMAIL.COM'
      };

      const updatedPlayer = {
        id: playerId,
        name: 'João Silva Atualizado',
        age: 26,
        email: 'joao.novo@email.com',
        username: 'joao123',
        password: 'hashedPassword',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.player.update.mockResolvedValue(updatedPlayer);

      const result = await playerRepository.update(playerId, updateData);

      expect(mockPrisma.player.update).toHaveBeenCalledWith({
        where: { id: playerId },
        data: {
          name: 'João Silva Atualizado',
          age: 26,
          email: 'joao.novo@email.com'
        }
      });
      expect(result).toEqual(updatedPlayer);
    });

    it('deve atualizar apenas o nome', async () => {
      const playerId = 'player123';
      const updateData = {
        name: 'Novo Nome'
      };

      const updatedPlayer = {
        id: playerId,
        name: 'Novo Nome',
        age: 25,
        email: 'joao@email.com',
        username: 'joao123',
        password: 'hashedPassword',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.player.update.mockResolvedValue(updatedPlayer);

      const result = await playerRepository.update(playerId, updateData);

      expect(mockPrisma.player.update).toHaveBeenCalledWith({
        where: { id: playerId },
        data: {
          name: 'Novo Nome'
        }
      });
      expect(result).toEqual(updatedPlayer);
    });

    it('deve atualizar apenas a idade', async () => {
      const playerId = 'player123';
      const updateData = {
        age: 30
      };

      const updatedPlayer = {
        id: playerId,
        name: 'João Silva',
        age: 30,
        email: 'joao@email.com',
        username: 'joao123',
        password: 'hashedPassword',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.player.update.mockResolvedValue(updatedPlayer);

      const result = await playerRepository.update(playerId, updateData);

      expect(mockPrisma.player.update).toHaveBeenCalledWith({
        where: { id: playerId },
        data: {
          age: 30
        }
      });
      expect(result).toEqual(updatedPlayer);
    });

    it('deve atualizar apenas o email e converter para lowercase', async () => {
      const playerId = 'player123';
      const updateData = {
        email: 'NOVO.EMAIL@TESTE.COM'
      };

      const updatedPlayer = {
        id: playerId,
        name: 'João Silva',
        age: 25,
        email: 'novo.email@teste.com',
        username: 'joao123',
        password: 'hashedPassword',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.player.update.mockResolvedValue(updatedPlayer);

      const result = await playerRepository.update(playerId, updateData);

      expect(mockPrisma.player.update).toHaveBeenCalledWith({
        where: { id: playerId },
        data: {
          email: 'novo.email@teste.com'
        }
      });
      expect(result).toEqual(updatedPlayer);
    });

    it('deve lidar com dados vazios', async () => {
      const playerId = 'player123';
      const updateData = {};

      const updatedPlayer = {
        id: playerId,
        name: 'João Silva',
        age: 25,
        email: 'joao@email.com',
        username: 'joao123',
        password: 'hashedPassword',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.player.update.mockResolvedValue(updatedPlayer);

      const result = await playerRepository.update(playerId, updateData);

      expect(mockPrisma.player.update).toHaveBeenCalledWith({
        where: { id: playerId },
        data: {}
      });
      expect(result).toEqual(updatedPlayer);
    });

    it('deve propagar erro do prisma', async () => {
      const playerId = 'player123';
      const updateData = { name: 'Novo Nome' };

      mockPrisma.player.update.mockRejectedValue(new Error('Player not found'));

      await expect(playerRepository.update(playerId, updateData)).rejects.toThrow('Player not found');
    });
  });

  describe('delete', () => {
    it('deve deletar jogador com sucesso', async () => {
      const playerId = 'player123';

      mockPrisma.player.delete.mockResolvedValue({
        id: playerId,
        name: 'João Silva',
        age: 25,
        email: 'joao@email.com',
        username: 'joao123',
        password: 'hashedPassword',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await playerRepository.delete(playerId);

      expect(mockPrisma.player.delete).toHaveBeenCalledWith({
        where: { id: playerId }
      });
    });

    it('deve propagar erro do prisma', async () => {
      const playerId = 'player123';

      mockPrisma.player.delete.mockRejectedValue(new Error('Player not found'));

      await expect(playerRepository.delete(playerId)).rejects.toThrow('Player not found');
    });
  });

  describe('findAll', () => {
    it('deve retornar todos os jogadores', async () => {
      const players = [
        {
          id: 'player1',
          name: 'João Silva',
          age: 25,
          email: 'joao@email.com',
          username: 'joao123',
          password: 'hashedPassword',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'player2',
          name: 'Maria Santos',
          age: 30,
          email: 'maria@email.com',
          username: 'maria456',
          password: 'hashedPassword2',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockPrisma.player.findMany.mockResolvedValue(players);

      const result = await playerRepository.findAll();

      expect(mockPrisma.player.findMany).toHaveBeenCalledWith();
      expect(result).toEqual(players);
    });

    it('deve retornar array vazio quando não há jogadores', async () => {
      mockPrisma.player.findMany.mockResolvedValue([]);

      const result = await playerRepository.findAll();

      expect(mockPrisma.player.findMany).toHaveBeenCalledWith();
      expect(result).toEqual([]);
    });

    it('deve propagar erro do prisma', async () => {
      mockPrisma.player.findMany.mockRejectedValue(new Error('Database error'));

      await expect(playerRepository.findAll()).rejects.toThrow('Database error');
    });
  });
});
