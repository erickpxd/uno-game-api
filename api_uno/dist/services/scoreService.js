"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScoreService = void 0;
const repositories_1 = require("../repositories");
class ScoreService {
    constructor() {
        this.scoreRepository = new repositories_1.ScoreRepository();
        this.playerRepository = new repositories_1.PlayerRepository();
        this.gameRepository = new repositories_1.GameRepository();
    }
    async createScore(scoreData) {
        const [playerExists, gameExists] = await Promise.all([
            this.playerRepository.findById(scoreData.playerId),
            this.gameRepository.findById(scoreData.gameId),
        ]);
        if (!playerExists) {
            throw new Error("O jogador especificado não existe");
        }
        if (!gameExists) {
            throw new Error("O jogo especificado não existe");
        }
        return await this.scoreRepository.create(scoreData);
    }
    async getScoreById(id) {
        return await this.scoreRepository.findById(id);
    }
    async updateScore(id, scoreData) {
        return await this.scoreRepository.update(id, scoreData);
    }
    async deleteScore(id) {
        await this.scoreRepository.delete(id);
    }
    async getScoresByGameId(gameId) {
        return await this.scoreRepository.findByGameId(gameId);
    }
    async getScoresByPlayerId(playerId) {
        return await this.scoreRepository.findByPlayerId(playerId);
    }
}
exports.ScoreService = ScoreService;
//# sourceMappingURL=scoreService.js.map