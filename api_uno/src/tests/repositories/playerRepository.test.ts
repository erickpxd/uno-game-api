import { PlayerRepository } from '../../repositories/playerRepository';
import { prisma } from '../../database/client';

jest.mock('../../database/client');

describe('PlayerRepository', () => {
  let playerRepository: PlayerRepository;

  beforeEach(() => {
    playerRepository = new PlayerRepository();
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new player successfully', async () => {
      const playerData = {
        name: 'John Doe',
        age: 25,
        email: 'john@example.com',
      };

      const expectedPlayer = {
        id: '1',
        name: 'John Doe',
        age: 25,
        email: 'john@example.com',
        username: '',
        password: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (prisma.player.create as jest.Mock).mockResolvedValue(expectedPlayer);

      const result = await playerRepository.create(playerData);

      expect(prisma.player.create).toHaveBeenCalledWith({
        data: {
          name: 'John Doe',
          age: 25,
          email: 'john@example.com',
          username: '',
          password: '',
        },
      });
      expect(result).toEqual(expectedPlayer);
    });

    it('should handle creation errors', async () => {
      const playerData = {
        name: 'John Doe',
        age: 25,
        email: 'john@example.com',
      };

      (prisma.player.create as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(playerRepository.create(playerData)).rejects.toThrow('Database error');
    });
  });

  describe('findById', () => {
    it('should find a player by id successfully', async () => {
      const expectedPlayer = {
        id: '1',
        name: 'John Doe',
        age: 25,
        email: 'john@example.com',
        username: '',
        password: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (prisma.player.findUnique as jest.Mock).mockResolvedValue(expectedPlayer);

      const result = await playerRepository.findById('1');

      expect(prisma.player.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(result).toEqual(expectedPlayer);
    });

    it('should return null when player not found', async () => {
      (prisma.player.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await playerRepository.findById('999');

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all players', async () => {
      const expectedPlayers = [
        {
          id: '1',
          name: 'John Doe',
          age: 25,
          email: 'john@example.com',
          username: '',
          password: '',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          name: 'Jane Smith',
          age: 30,
          email: 'jane@example.com',
          username: '',
          password: '',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      (prisma.player.findMany as jest.Mock).mockResolvedValue(expectedPlayers);

      const result = await playerRepository.findAll();

      expect(prisma.player.findMany).toHaveBeenCalledWith();
      expect(result).toEqual(expectedPlayers);
    });
  });

  describe('update', () => {
    it('should update a player successfully', async () => {
      const updateData = {
        name: 'John Updated',
        age: 26,
      };

      const expectedPlayer = {
        id: '1',
        name: 'John Updated',
        age: 26,
        email: 'john@example.com',
        username: '',
        password: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (prisma.player.update as jest.Mock).mockResolvedValue(expectedPlayer);

      const result = await playerRepository.update('1', updateData);

      expect(prisma.player.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: {
          name: 'John Updated',
          age: 26,
        },
      });
      expect(result).toEqual(expectedPlayer);
    });

    it('should handle update errors', async () => {
      const updateData = {
        name: 'John Updated',
      };

      (prisma.player.update as jest.Mock).mockRejectedValue(new Error('Update failed'));

      await expect(playerRepository.update('1', updateData)).rejects.toThrow('Update failed');
    });
  });

  describe('delete', () => {
    it('should delete a player successfully', async () => {
      (prisma.player.delete as jest.Mock).mockResolvedValue(undefined);

      await playerRepository.delete('1');

      expect(prisma.player.delete).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should handle delete errors', async () => {
      (prisma.player.delete as jest.Mock).mockRejectedValue(new Error('Delete failed'));

      await expect(playerRepository.delete('1')).rejects.toThrow('Delete failed');
    });
  });
});
