"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const router = (0, express_1.Router)();
const scoreController = new controllers_1.ScoreController();
router.post("/", (req, res) => scoreController.create(req, res));
router.get("/:id", (req, res) => scoreController.getById(req, res));
router.put("/:id", (req, res) => scoreController.update(req, res));
router.delete("/:id", (req, res) => scoreController.delete(req, res));
exports.default = router;
//# sourceMappingURL=scoreRoutes.js.map