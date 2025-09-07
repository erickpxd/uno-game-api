import { Router } from "express";
import { CardController } from "../controllers";

const router = Router();
const cardController = new CardController();

router.post("/", cardController.create.bind(cardController));
router.get("/:id", cardController.getById.bind(cardController));
router.put("/:id", cardController.update.bind(cardController));
router.delete("/:id", cardController.delete.bind(cardController));

export default router;
