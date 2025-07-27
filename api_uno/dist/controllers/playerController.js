"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlayerController = void 0;
const services_1 = require("../services");
const validation_1 = require("../utils/validation");
const response_1 = require("../utils/response");
class PlayerController {
    constructor() {
        this.playerService = new services_1.PlayerService();
    }
    async create(req, res) {
        try {
            const validation = (0, validation_1.validatePlayer)(req.body);
            if (!validation.isValid) {
                res
                    .status(400)
                    .json((0, response_1.formatResponse)(false, null, "Dados inválidos", validation.errors));
                return;
            }
            const player = await this.playerService.createPlayer(req.body);
            res
                .status(201)
                .json((0, response_1.formatResponse)(true, player, "Jogador criado com sucesso"));
        }
        catch (error) {
            res
                .status(500)
                .json((0, response_1.formatResponse)(false, null, "Erro interno do servidor", [
                error.message,
            ]));
        }
    }
    async getById(req, res) {
        try {
            const { id } = req.params;
            const player = await this.playerService.getPlayerById(`${id}`);
            if (!player) {
                res
                    .status(404)
                    .json((0, response_1.formatResponse)(false, null, "Jogador não encontrado"));
                return;
            }
            res.json((0, response_1.formatResponse)(true, player, "Jogador encontrado"));
        }
        catch (error) {
            res
                .status(500)
                .json((0, response_1.formatResponse)(false, null, "Erro interno do servidor", [
                error.message,
            ]));
        }
    }
    async update(req, res) {
        try {
            const { id } = req.params;
            const validation = (0, validation_1.validatePlayer)(req.body);
            if (!validation.isValid) {
                res
                    .status(400)
                    .json((0, response_1.formatResponse)(false, null, "Dados inválidos", validation.errors));
                return;
            }
            const player = await this.playerService.updatePlayer(`${id}`, req.body);
            res.json((0, response_1.formatResponse)(true, player, "Jogador atualizado com sucesso"));
        }
        catch (error) {
            if (error.code === "P2025") {
                res
                    .status(404)
                    .json((0, response_1.formatResponse)(false, null, "Jogador não encontrado"));
                return;
            }
            res
                .status(500)
                .json((0, response_1.formatResponse)(false, null, "Erro interno do servidor", [
                error.message,
            ]));
        }
    }
    async delete(req, res) {
        try {
            const { id } = req.params;
            await this.playerService.deletePlayer(`${id}`);
            res.json((0, response_1.formatResponse)(true, null, "Jogador excluído com sucesso"));
        }
        catch (error) {
            if (error.code === "P2025") {
                res
                    .status(404)
                    .json((0, response_1.formatResponse)(false, null, "Jogador não encontrado"));
                return;
            }
            res
                .status(500)
                .json((0, response_1.formatResponse)(false, null, "Erro interno do servidor", [
                error.message,
            ]));
        }
    }
}
exports.PlayerController = PlayerController;
//# sourceMappingURL=playerController.js.map