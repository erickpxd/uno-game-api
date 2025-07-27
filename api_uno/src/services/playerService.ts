import { PlayerRepository } from "../repositories";
import { Player } from "../types";

export class PlayerService {
  private playerRepository: PlayerRepository;

  constructor() {
    this.playerRepository = new PlayerRepository();
  }

  async createPlayer(
    playerData: Omit<Player, "id" | "createdAt">
  ): Promise<Player> {
    return await this.playerRepository.create(playerData);
  }

  async getPlayerById(id: string): Promise<Player | null> {
    return await this.playerRepository.findById(id);
  }

  async updatePlayer(
    id: string,
    playerData: Omit<Player, "id" | "createdAt">
  ): Promise<Player> {
    return await this.playerRepository.update(id, playerData);
  }

  async deletePlayer(id: string): Promise<void> {
    await this.playerRepository.delete(id);
  }

  async getAllPlayers(): Promise<Player[]> {
    return await this.playerRepository.findAll();
  }
}
