import { CardRepository, GameRepository } from "../repositories";
import { Card } from "../types";

export class CardService {
  private cardRepository: CardRepository;
  private gameRepository: GameRepository;

  constructor() {
    this.cardRepository = new CardRepository();
    this.gameRepository = new GameRepository();
  }

  async createCard(cardData: Omit<Card, "id" | "createdAt">): Promise<Card> {
    // Verificar se o jogo existe
    const gameExists = await this.gameRepository.findById(cardData.gameId);
    if (!gameExists) {
      throw new Error("O jogo especificado não existe");
    }

    return await this.cardRepository.create(cardData);
  }

  async getCardById(id: string): Promise<any> {
    return await this.cardRepository.findById(id);
  }

  async updateCard(
    id: string,
    cardData: Omit<Card, "id" | "createdAt">
  ): Promise<Card> {
    return await this.cardRepository.update(id, cardData);
  }

  async deleteCard(id: string): Promise<void> {
    await this.cardRepository.delete(id);
  }

  async getCardsByGameId(gameId: string): Promise<Card[]> {
    return await this.cardRepository.findByGameId(gameId);
  }
}
