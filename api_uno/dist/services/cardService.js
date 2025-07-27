"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CardService = void 0;
const repositories_1 = require("../repositories");
class CardService {
    constructor() {
        this.cardRepository = new repositories_1.CardRepository();
        this.gameRepository = new repositories_1.GameRepository();
    }
    async createCard(cardData) {
        const gameExists = await this.gameRepository.findById(cardData.gameId);
        if (!gameExists) {
            throw new Error("O jogo especificado não existe");
        }
        return await this.cardRepository.create(cardData);
    }
    async getCardById(id) {
        return await this.cardRepository.findById(id);
    }
    async updateCard(id, cardData) {
        return await this.cardRepository.update(id, cardData);
    }
    async deleteCard(id) {
        await this.cardRepository.delete(id);
    }
    async getCardsByGameId(gameId) {
        return await this.cardRepository.findByGameId(gameId);
    }
}
exports.CardService = CardService;
//# sourceMappingURL=cardService.js.map