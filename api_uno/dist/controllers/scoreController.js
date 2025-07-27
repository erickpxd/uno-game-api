"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScoreController = void 0;
const services_1 = require("../services");
const validation_1 = require("../utils/validation");
const response_1 = require("../utils/response");
class ScoreController {
    constructor() {
        this.scoreService = new services_1.ScoreService();
    }
    async create(req, res) {
        try {
            const validation = (0, validation_1.validateScore)(req.body);
            if (!validation.isValid) {
                res
                    .status(400)
                    .json((0, response_1.formatResponse)(false, null, "Dados inválidos", validation.errors));
                return;
            }
            const score = await this.scoreService.createScore(req.body);
            res
                .status(201)
                .json((0, response_1.formatResponse)(true, score, "Pontuação criada com sucesso"));
        }
        catch (error) {
            if (error.message.includes("não existe")) {
                res
                    .status(400)
                    .json((0, response_1.formatResponse)(false, null, error.message, [error.message]));
                return;
            }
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
            const score = await this.scoreService.getScoreById(`${id}`);
            if (!score) {
                res
                    .status(404)
                    .json((0, response_1.formatResponse)(false, null, "Pontuação não encontrada"));
                return;
            }
            res.json((0, response_1.formatResponse)(true, score, "Pontuação encontrada"));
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
            const validation = (0, validation_1.validateScore)(req.body);
            if (!validation.isValid) {
                res
                    .status(400)
                    .json((0, response_1.formatResponse)(false, null, "Dados inválidos", validation.errors));
                return;
            }
            const score = await this.scoreService.updateScore(`${id}`, req.body);
            res.json((0, response_1.formatResponse)(true, score, "Pontuação atualizada com sucesso"));
        }
        catch (error) {
            if (error.code === "P2025") {
                res
                    .status(404)
                    .json((0, response_1.formatResponse)(false, null, "Pontuação não encontrada"));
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
            await this.scoreService.deleteScore(`${id}`);
            res.json((0, response_1.formatResponse)(true, null, "Pontuação excluída com sucesso"));
        }
        catch (error) {
            if (error.code === "P2025") {
                res
                    .status(404)
                    .json((0, response_1.formatResponse)(false, null, "Pontuação não encontrada"));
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
exports.ScoreController = ScoreController;
//# sourceMappingURL=scoreController.js.map