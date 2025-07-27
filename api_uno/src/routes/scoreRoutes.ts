import { Router } from "express";
import { ScoreController } from "../controllers";

const router = Router();
const scoreController = new ScoreController();

router.post("/", (req, res) => scoreController.create(req, res));
router.get("/:id", (req, res) => scoreController.getById(req, res));
router.put("/:id", (req, res) => scoreController.update(req, res));
router.delete("/:id", (req, res) => scoreController.delete(req, res));

export default router;
