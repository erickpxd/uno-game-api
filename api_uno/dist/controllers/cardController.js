"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CardController = void 0;
const services_1 = require("../services");
const validation_1 = require("../utils/validation");
const response_1 = require("../utils/response");
class CardController {
    constructor() {
        this.cardService = new services_1.CardService();
    }
    async create(req, res) {
        try {
            const validation = (0, validation_1.validateCard)(req.body);
            if (!validation.isValid) {
                res
                    .status(400)
                    .json((0, response_1.formatResponse)(false, null, "Dados inválidos", validation.errors));
                return;
            }
            const card = await this.cardService.createCard(req.body);
            res
                .status(201)
                .json((0, response_1.formatResponse)(true, card, "Carta criada com sucesso"));
        }
        catch (error) {
            if (error.message === "O jogo especificado não existe") {
                res
                    .status(400)
                    .json((0, response_1.formatResponse)(false, null, "Jogo não encontrado", [error.message]));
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
            const card = await this.cardService.getCardById(`${id}`);
            if (!card) {
                res
                    .status(404)
                    .json((0, response_1.formatResponse)(false, null, "Carta não encontrada"));
                return;
            }
            res.json((0, response_1.formatResponse)(true, card, "Carta encontrada"));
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
            const validation = (0, validation_1.validateCard)(req.body);
            if (!validation.isValid) {
                res
                    .status(400)
                    .json((0, response_1.formatResponse)(false, null, "Dados inválidos", validation.errors));
                return;
            }
            const card = await this.cardService.updateCard(`${id}`, req.body);
            res.json((0, response_1.formatResponse)(true, card, "Carta atualizada com sucesso"));
        }
        catch (error) {
            if (error.code === "P2025") {
                res
                    .status(404)
                    .json((0, response_1.formatResponse)(false, null, "Carta não encontrada"));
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
            await this.cardService.deleteCard(`${id}`);
            res.json((0, response_1.formatResponse)(true, null, "Carta excluída com sucesso"));
        }
        catch (error) {
            if (error.code === "P2025") {
                res
                    .status(404)
                    .json((0, response_1.formatResponse)(false, null, "Carta não encontrada"));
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
exports.CardController = CardController;
//# sourceMappingURL=cardController.js.map