"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameRepository = void 0;
const client_1 = require("../database/client");
class GameRepository {
    async create(gameData) {
        return await client_1.prisma.game.create({
            data: {
                title: gameData.title.trim(),
                status: gameData.status,
                maxPlayers: gameData.maxPlayers,
            },
        });
    }
    async findById(id) {
        return await client_1.prisma.game.findUnique({
            where: { id },
            include: {
                cards: true,
                scores: {
                    include: {
                        player: true,
                    },
                },
            },
        });
    }
    async update(id, gameData) {
        return await client_1.prisma.game.update({
            where: { id },
            data: {
                title: gameData.title.trim(),
                status: gameData.status,
                maxPlayers: gameData.maxPlayers,
            },
        });
    }
    async delete(id) {
        await client_1.prisma.game.delete({
            where: { id },
        });
    }
    async findAll() {
        return await client_1.prisma.game.findMany();
    }
}
exports.GameRepository = GameRepository;
//# sourceMappingURL=gameRepository.js.map