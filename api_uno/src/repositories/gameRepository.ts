import { prisma } from "../database/client";
import { Game } from "../types";

export class GameRepository {
  async create(gameData: Omit<Game, "id" | "createdAt">): Promise<Game> {
    return await prisma.game.create({
      data: {
        title: gameData.title.trim(),
        status: gameData.status,
        maxPlayers: gameData.maxPlayers,
      },
    });
  }

  async findById(id: string): Promise<any> {
    return await prisma.game.findUnique({
      where: { id },
      include: {
        cards: true,
        scores: {
          include: {
            player: true,
          },
        },
      },
    });
  }

  async update(
    id: string,
    gameData: Omit<Game, "id" | "createdAt">
  ): Promise<Game> {
    return await prisma.game.update({
      where: { id },
      data: {
        title: gameData.title.trim(),
        status: gameData.status,
        maxPlayers: gameData.maxPlayers,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.game.delete({
      where: { id },
    });
  }

  async findAll(): Promise<Game[]> {
    return await prisma.game.findMany();
  }
}
