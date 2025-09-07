import { Router } from "express";
import { PlayerController } from "../controllers";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();
const playerController = new PlayerController();

// Aqui usamos o bind(playerController) para manter o this da classe
router.get("/", playerController.getAll.bind(playerController));
router.post(
  "/",
  authenticateToken,
  playerController.create.bind(playerController)
);
router.get(
  "/:id",
  authenticateToken,
  playerController.getById.bind(playerController)
);
router.put(
  "/:id",
  authenticateToken,
  playerController.update.bind(playerController)
);
router.delete(
  "/:id",
  authenticateToken,
  playerController.delete.bind(playerController)
);

export default router;
