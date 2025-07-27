"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const router = (0, express_1.Router)();
const playerController = new controllers_1.PlayerController();
router.post("/", (req, res) => playerController.create(req, res));
router.get("/:id", (req, res) => playerController.getById(req, res));
router.put("/:id", (req, res) => playerController.update(req, res));
router.delete("/:id", (req, res) => playerController.delete(req, res));
exports.default = router;
//# sourceMappingURL=playerRoutes.js.map