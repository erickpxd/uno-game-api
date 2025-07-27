import {
  ScoreRepository,
  PlayerRepository,
  GameRepository,
} from "../repositories";
import { Score } from "../types";

export class ScoreService {
  private scoreRepository: ScoreRepository;
  private playerRepository: PlayerRepository;
  private gameRepository: GameRepository;

  constructor() {
    this.scoreRepository = new ScoreRepository();
    this.playerRepository = new PlayerRepository();
    this.gameRepository = new GameRepository();
  }

  async createScore(
    scoreData: Omit<Score, "id" | "timestamp">
  ): Promise<Score> {
    // Verificar se player e game existem
    const [playerExists, gameExists] = await Promise.all([
      this.playerRepository.findById(scoreData.playerId),
      this.gameRepository.findById(scoreData.gameId),
    ]);

    if (!playerExists) {
      throw new Error("O jogador especificado não existe");
    }

    if (!gameExists) {
      throw new Error("O jogo especificado não existe");
    }

    return await this.scoreRepository.create(scoreData);
  }

  async getScoreById(id: string): Promise<any> {
    return await this.scoreRepository.findById(id);
  }

  async updateScore(
    id: string,
    scoreData: Omit<Score, "id" | "timestamp">
  ): Promise<Score> {
    return await this.scoreRepository.update(id, scoreData);
  }

  async deleteScore(id: string): Promise<void> {
    await this.scoreRepository.delete(id);
  }

  async getScoresByGameId(gameId: string): Promise<Score[]> {
    return await this.scoreRepository.findByGameId(gameId);
  }

  async getScoresByPlayerId(playerId: string): Promise<Score[]> {
    return await this.scoreRepository.findByPlayerId(playerId);
  }
}
