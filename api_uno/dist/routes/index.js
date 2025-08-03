"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const playerRoutes_1 = __importDefault(require("./playerRoutes"));
const gameRoutes_1 = __importDefault(require("./gameRoutes"));
const cardRoutes_1 = __importDefault(require("./cardRoutes"));
const scoreRoutes_1 = __importDefault(require("./scoreRoutes"));
const authRoutes_1 = __importDefault(require("./authRoutes"));
const router = (0, express_1.Router)();
router.use("/auth", authRoutes_1.default);
router.use("/players", playerRoutes_1.default);
router.use("/games", gameRoutes_1.default);
router.use("/cards", cardRoutes_1.default);
router.use("/scores", scoreRoutes_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map