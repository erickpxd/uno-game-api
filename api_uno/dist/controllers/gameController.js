"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameController = void 0;
const services_1 = require("../services");
const validation_1 = require("../utils/validation");
const response_1 = require("../utils/response");
class GameController {
    constructor() {
        this.gameService = new services_1.GameService();
    }
    async create(req, res) {
        try {
            const validation = (0, validation_1.validateGame)(req.body);
            if (!validation.isValid) {
                res
                    .status(400)
                    .json((0, response_1.formatResponse)(false, null, "Dados inválidos", validation.errors));
                return;
            }
            const game = await this.gameService.createGame(req.body);
            res
                .status(201)
                .json((0, response_1.formatResponse)(true, game, "Jogo criado com sucesso"));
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
            const game = await this.gameService.getGameById(`${id}`);
            if (!game) {
                res
                    .status(404)
                    .json((0, response_1.formatResponse)(false, null, "Jogo não encontrado"));
                return;
            }
            res.json((0, response_1.formatResponse)(true, game, "Jogo encontrado"));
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
            const validation = (0, validation_1.validateGame)(req.body);
            if (!validation.isValid) {
                res
                    .status(400)
                    .json((0, response_1.formatResponse)(false, null, "Dados inválidos", validation.errors));
                return;
            }
            const game = await this.gameService.updateGame(`${id}`, req.body);
            res.json((0, response_1.formatResponse)(true, game, "Jogo atualizado com sucesso"));
        }
        catch (error) {
            if (error.code === "P2025") {
                res
                    .status(404)
                    .json((0, response_1.formatResponse)(false, null, "Jogo não encontrado"));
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
            await this.gameService.deleteGame(`${id}`);
            res.json((0, response_1.formatResponse)(true, null, "Jogo excluído com sucesso"));
        }
        catch (error) {
            if (error.code === "P2025") {
                res
                    .status(404)
                    .json((0, response_1.formatResponse)(false, null, "Jogo não encontrado"));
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
exports.GameController = GameController;
//# sourceMappingURL=gameController.js.map