import { Player } from "../types";
export declare class PlayerService {
    private playerRepository;
    constructor();
    createPlayer(playerData: Omit<Player, "id" | "createdAt">): Promise<Player>;
    getPlayerById(id: string): Promise<Player | null>;
    updatePlayer(id: string, playerData: Omit<Player, "id" | "createdAt">): Promise<Player>;
    deletePlayer(id: string): Promise<void>;
    getAllPlayers(): Promise<Player[]>;
}
//# sourceMappingURL=playerService.d.ts.map