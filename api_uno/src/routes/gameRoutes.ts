import { Router } from "express";
import { GameController } from "../controllers";

const router = Router();
const gameController = new GameController();

router.post("/", (req, res) => gameController.create(req, res));
router.get("/:id", (req, res) => gameController.getById(req, res));
router.put("/:id", (req, res) => gameController.update(req, res));
router.delete("/:id", (req, res) => gameController.delete(req, res));

export default router;
