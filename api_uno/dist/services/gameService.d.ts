import { Game } from "../types";
export declare class GameService {
    private gameRepository;
    constructor();
    createGame(gameData: Omit<Game, "id" | "createdAt">): Promise<Game>;
    getGameById(id: string): Promise<any>;
    updateGame(id: string, gameData: Omit<Game, "id" | "createdAt">): Promise<Game>;
    deleteGame(id: string): Promise<void>;
    getAllGames(): Promise<Game[]>;
}
//# sourceMappingURL=gameService.d.ts.map