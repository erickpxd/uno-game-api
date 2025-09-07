import { Router } from "express";
import { ScoreController } from "../controllers";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();
const scoreController = new ScoreController();

router.post(
  "/",
  authenticateToken,
  scoreController.create.bind(scoreController)
);
router.get(
  "/:id",
  authenticateToken,
  scoreController.getById.bind(scoreController)
);
router.put(
  "/:id",
  authenticateToken,
  scoreController.update.bind(scoreController)
);
router.delete(
  "/:id",
  authenticateToken,
  scoreController.delete.bind(scoreController)
);

export default router;
