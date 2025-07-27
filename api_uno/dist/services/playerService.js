"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlayerService = void 0;
const repositories_1 = require("../repositories");
class PlayerService {
    constructor() {
        this.playerRepository = new repositories_1.PlayerRepository();
    }
    async createPlayer(playerData) {
        return await this.playerRepository.create(playerData);
    }
    async getPlayerById(id) {
        return await this.playerRepository.findById(id);
    }
    async updatePlayer(id, playerData) {
        return await this.playerRepository.update(id, playerData);
    }
    async deletePlayer(id) {
        await this.playerRepository.delete(id);
    }
    async getAllPlayers() {
        return await this.playerRepository.findAll();
    }
}
exports.PlayerService = PlayerService;
//# sourceMappingURL=playerService.js.map