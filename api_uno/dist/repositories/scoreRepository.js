"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScoreRepository = void 0;
const client_1 = require("../database/client");
class ScoreRepository {
    async create(scoreData) {
        return await client_1.prisma.score.create({
            data: {
                playerId: scoreData.playerId,
                gameId: scoreData.gameId,
                score: scoreData.score,
            },
        });
    }
    async findById(id) {
        return await client_1.prisma.score.findUnique({
            where: { id },
            include: {
                player: true,
                game: true,
            },
        });
    }
    async update(id, scoreData) {
        return await client_1.prisma.score.update({
            where: { id },
            data: {
                playerId: scoreData.playerId,
                gameId: scoreData.gameId,
                score: scoreData.score,
            },
        });
    }
    async delete(id) {
        await client_1.prisma.score.delete({
            where: { id },
        });
    }
    async findByGameId(gameId) {
        return await client_1.prisma.score.findMany({
            where: { gameId },
            include: {
                player: true,
            },
        });
    }
    async findByPlayerId(playerId) {
        return await client_1.prisma.score.findMany({
            where: { playerId },
            include: {
                game: true,
            },
        });
    }
}
exports.ScoreRepository = ScoreRepository;
//# sourceMappingURL=scoreRepository.js.map