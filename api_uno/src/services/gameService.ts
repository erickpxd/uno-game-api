import { GameRepository } from "../repositories";
import { Game } from "../types";

export class GameService {
  private gameRepository: GameRepository;

  constructor() {
    this.gameRepository = new GameRepository();
  }

  async createGame(gameData: Omit<Game, "id" | "createdAt">): Promise<Game> {
    return await this.gameRepository.create(gameData);
  }

  async getGameById(id: string): Promise<any> {
    return await this.gameRepository.findById(id);
  }

  async updateGame(
    id: string,
    gameData: Omit<Game, "id" | "createdAt">
  ): Promise<Game> {
    return await this.gameRepository.update(id, gameData);
  }

  async deleteGame(id: string): Promise<void> {
    await this.gameRepository.delete(id);
  }

  async getAllGames(): Promise<Game[]> {
    return await this.gameRepository.findAll();
  }
}
