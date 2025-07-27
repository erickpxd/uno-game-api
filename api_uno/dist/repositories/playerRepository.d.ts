import { Player } from "../types";
export declare class PlayerRepository {
    create(playerData: Omit<Player, "id" | "createdAt">): Promise<Player>;
    findById(id: string): Promise<Player | null>;
    update(id: string, playerData: Omit<Player, "id" | "createdAt">): Promise<Player>;
    delete(id: string): Promise<void>;
    findAll(): Promise<Player[]>;
}
//# sourceMappingURL=playerRepository.d.ts.map