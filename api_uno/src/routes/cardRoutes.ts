import { Router } from "express";
import { CardController } from "../controllers";

const router = Router();
const cardController = new CardController();

router.post("/", (req, res) => cardController.create(req, res));
router.get("/:id", (req, res) => cardController.getById(req, res));
router.put("/:id", (req, res) => cardController.update(req, res));
router.delete("/:id", (req, res) => cardController.delete(req, res));

export default router;
