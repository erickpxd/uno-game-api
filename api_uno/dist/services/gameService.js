"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameService = void 0;
const repositories_1 = require("../repositories");
class GameService {
    constructor() {
        this.gameRepository = new repositories_1.GameRepository();
    }
    async createGame(gameData) {
        return await this.gameRepository.create(gameData);
    }
    async getGameById(id) {
        return await this.gameRepository.findById(id);
    }
    async updateGame(id, gameData) {
        return await this.gameRepository.update(id, gameData);
    }
    async deleteGame(id) {
        await this.gameRepository.delete(id);
    }
    async getAllGames() {
        return await this.gameRepository.findAll();
    }
}
exports.GameService = GameService;
//# sourceMappingURL=gameService.js.map