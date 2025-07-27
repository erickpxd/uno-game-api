"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CardRepository = void 0;
const client_1 = require("../database/client");
class CardRepository {
    async create(cardData) {
        return await client_1.prisma.card.create({
            data: {
                color: cardData.color,
                value: cardData.value,
                gameId: cardData.gameId,
            },
        });
    }
    async findById(id) {
        return await client_1.prisma.card.findUnique({
            where: { id },
            include: {
                game: true,
            },
        });
    }
    async update(id, cardData) {
        return await client_1.prisma.card.update({
            where: { id },
            data: {
                color: cardData.color,
                value: cardData.value,
                gameId: cardData.gameId,
            },
        });
    }
    async delete(id) {
        await client_1.prisma.card.delete({
            where: { id },
        });
    }
    async findByGameId(gameId) {
        return await client_1.prisma.card.findMany({
            where: { gameId },
        });
    }
}
exports.CardRepository = CardRepository;
//# sourceMappingURL=cardRepository.js.map