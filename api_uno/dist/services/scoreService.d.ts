import { Score } from "../types";
export declare class ScoreService {
    private scoreRepository;
    private playerRepository;
    private gameRepository;
    constructor();
    createScore(scoreData: Omit<Score, "id" | "timestamp">): Promise<Score>;
    getScoreById(id: string): Promise<any>;
    updateScore(id: string, scoreData: Omit<Score, "id" | "timestamp">): Promise<Score>;
    deleteScore(id: string): Promise<void>;
    getScoresByGameId(gameId: string): Promise<Score[]>;
    getScoresByPlayerId(playerId: string): Promise<Score[]>;
}
//# sourceMappingURL=scoreService.d.ts.map