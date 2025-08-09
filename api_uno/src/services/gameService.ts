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

  // Funcionalidades específicas do jogo UNO
  async joinGame(gameId: string, playerId: string) {
    return await this.gameRepository.joinGame(gameId, playerId);
  }

  async startGame(gameId: string) {
    return await this.gameRepository.startGame(gameId);
  }

  async leaveGame(gameId: string, playerId: string) {
    return await this.gameRepository.leaveGame(gameId, playerId);
  }

  async endGame(gameId: string, winnerId?: string) {
    return await this.gameRepository.endGame(gameId, winnerId);
  }

  async getGameState(gameId: string) {
    return await this.gameRepository.getGameState(gameId);
  }

  async getGamePlayers(gameId: string) {
    return await this.gameRepository.getGamePlayers(gameId);
  }

  async getCurrentPlayer(gameId: string) {
    return await this.gameRepository.getCurrentPlayer(gameId);
  }

  async drawCard(gameId: string, playerId: string) {
    return await this.gameRepository.drawCard(gameId, playerId);
  }

  async getCurrentScores(gameId: string) {
    return await this.gameRepository.getCurrentScores(gameId);
  }

  async playCard(
    gameId: string,
    playerId: string,
    cardId: string,
    chosenColor?: string
  ) {
    return await this.gameRepository.playCard(
      gameId,
      playerId,
      cardId,
      chosenColor
    );
  }

  async getPlayerHand(gameId: string, playerId: string) {
    return await this.gameRepository.getPlayerHand(gameId, playerId);
  }
}
