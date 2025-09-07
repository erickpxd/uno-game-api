import { Router } from "express";
import { CardController } from "../controllers";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();
const cardController = new CardController();

router.post("/", authenticateToken, cardController.create.bind(cardController));
router.get(
  "/:id",
  authenticateToken,
  cardController.getById.bind(cardController)
);
router.put(
  "/:id",
  authenticateToken,
  cardController.update.bind(cardController)
);
router.delete(
  "/:id",
  authenticateToken,
  cardController.delete.bind(cardController)
);

export default router;
