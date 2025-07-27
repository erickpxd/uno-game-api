import { prisma } from "../database/client";
import { Player } from "../types";

export class PlayerRepository {
  async create(playerData: Omit<Player, "id" | "createdAt">): Promise<Player> {
    return await prisma.player.create({
      data: {
        name: playerData.name.trim(),
        age: playerData.age,
        email: playerData.email.toLowerCase().trim(),
      },
    });
  }

  async findById(id: string): Promise<Player | null> {
    return await prisma.player.findUnique({
      where: { id },
    });
  }

  async update(
    id: string,
    playerData: Omit<Player, "id" | "createdAt">
  ): Promise<Player> {
    return await prisma.player.update({
      where: { id },
      data: {
        name: playerData.name.trim(),
        age: playerData.age,
        email: playerData.email.toLowerCase().trim(),
      },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.player.delete({
      where: { id },
    });
  }

  async findAll(): Promise<Player[]> {
    return await prisma.player.findMany();
  }
}
