"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const router = (0, express_1.Router)();
const gameController = new controllers_1.GameController();
router.post("/", (req, res) => gameController.create(req, res));
router.get("/:id", (req, res) => gameController.getById(req, res));
router.put("/:id", (req, res) => gameController.update(req, res));
router.delete("/:id", (req, res) => gameController.delete(req, res));
exports.default = router;
//# sourceMappingURL=gameRoutes.js.map