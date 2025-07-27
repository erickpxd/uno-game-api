"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const router = (0, express_1.Router)();
const cardController = new controllers_1.CardController();
router.post("/", (req, res) => cardController.create(req, res));
router.get("/:id", (req, res) => cardController.getById(req, res));
router.put("/:id", (req, res) => cardController.update(req, res));
router.delete("/:id", (req, res) => cardController.delete(req, res));
exports.default = router;
//# sourceMappingURL=cardRoutes.js.map