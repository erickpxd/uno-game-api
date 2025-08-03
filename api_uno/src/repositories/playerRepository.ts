import { prisma } from "../database/client";
import { Player } from "../types";

export class PlayerRepository {
  async create(playerData: Omit<Player, "id" | "createdAt" | "updatedAt">): Promise<Player> {
    return await prisma.player.create({
      data: {
        name: playerData.name.trim(),
        age: playerData.age,
        email: playerData.email.toLowerCase().trim(),
        username: playerData.username.trim(),
        password: playerData.password,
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
    playerData: Partial<Omit<Player, "id" | "createdAt" | "updatedAt">>
  ): Promise<Player> {
    const updateData: any = {};
    
    if (playerData.name) updateData.name = playerData.name.trim();
    if (playerData.age) updateData.age = playerData.age;
    if (playerData.email) updateData.email = playerData.email.toLowerCase().trim();
    if (playerData.username) updateData.username = playerData.username.trim();
    if (playerData.password) updateData.password = playerData.password;
    
    return await prisma.player.update({
      where: { id },
      data: updateData,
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
