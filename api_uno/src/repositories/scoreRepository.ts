import { prisma } from "../database/client";
import { Score } from "../types";

export class ScoreRepository {
  async create(scoreData: Omit<Score, "id" | "timestamp">): Promise<Score> {
    return await prisma.score.create({
      data: {
        playerId: scoreData.playerId,
        gameId: scoreData.gameId,
        score: scoreData.score,
      },
    });
  }

  async findById(id: string): Promise<any> {
    return await prisma.score.findUnique({
      where: { id },
      include: {
        player: true,
        game: true,
      },
    });
  }

  async update(
    id: string,
    scoreData: Omit<Score, "id" | "timestamp">
  ): Promise<Score> {
    return await prisma.score.update({
      where: { id },
      data: {
        playerId: scoreData.playerId,
        gameId: scoreData.gameId,
        score: scoreData.score,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.score.delete({
      where: { id },
    });
  }

  async findByGameId(gameId: string): Promise<Score[]> {
    return await prisma.score.findMany({
      where: { gameId },
      include: {
        player: true,
      },
    });
  }

  async findByPlayerId(playerId: string): Promise<Score[]> {
    return await prisma.score.findMany({
      where: { playerId },
      include: {
        game: true,
      },
    });
  }
}
