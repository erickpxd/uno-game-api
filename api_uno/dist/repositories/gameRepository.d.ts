import { Game } from "../types";
export declare class GameRepository {
    create(gameData: Omit<Game, "id" | "createdAt">): Promise<Game>;
    findById(id: string): Promise<any>;
    update(id: string, gameData: Omit<Game, "id" | "createdAt">): Promise<Game>;
    delete(id: string): Promise<void>;
    findAll(): Promise<Game[]>;
}
//# sourceMappingURL=gameRepository.d.ts.map