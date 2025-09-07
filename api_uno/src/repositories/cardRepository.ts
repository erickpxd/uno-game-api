import { CardColor, CardValue } from "@prisma/client";
import { prisma } from "../database/client";
import { Card } from "../types";

export class CardRepository {
  async create(cardData: Omit<Card, "id" | "createdAt">): Promise<Card> {
    return await prisma.card.create({
      data: {
        color: (cardData.color as string).toUpperCase() as CardColor,
        value: (cardData.value as string).toUpperCase() as CardValue,
        gameId: cardData.gameId,
      },
    });
  }

  async findById(id: string): Promise<any> {
    return await prisma.card.findUnique({
      where: { id },
      include: {
        game: true,
      },
    });
  }

  async update(
    id: string,
    cardData: Omit<Card, "id" | "createdAt">
  ): Promise<Card> {
    return await prisma.card.update({
      where: { id },
      data: {
        color: (cardData.color as string).toUpperCase() as CardColor,
        value: (cardData.value as string).toUpperCase() as CardValue,
        gameId: cardData.gameId,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.card.delete({
      where: { id },
    });
  }

  async findByGameId(gameId: string): Promise<Card[]> {
    return await prisma.card.findMany({
      where: { gameId },
    });
  }
}
