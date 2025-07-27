import { Score } from "../types";
export declare class ScoreRepository {
    create(scoreData: Omit<Score, "id" | "timestamp">): Promise<Score>;
    findById(id: string): Promise<any>;
    update(id: string, scoreData: Omit<Score, "id" | "timestamp">): Promise<Score>;
    delete(id: string): Promise<void>;
    findByGameId(gameId: string): Promise<Score[]>;
    findByPlayerId(playerId: string): Promise<Score[]>;
}
//# sourceMappingURL=scoreRepository.d.ts.map