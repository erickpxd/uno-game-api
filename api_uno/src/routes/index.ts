// export default router;

import { Router } from "express";
import authRoutes from "./authRoutes";
import cardRoutes from "./cardRoutes";
import gameRoutes from "./gameRoutes";
import playerRoutes from "./playerRoutes";
import scoreRoutes from "./scoreRoutes";
import { PlayerController } from "../controllers/playerController";

const playerController = new PlayerController();

const router = Router();

router.use("/auth", authRoutes);
router.use("/cards", cardRoutes);
router.use("/games", gameRoutes);
router.use("/players", playerRoutes);
router.use("/scores", scoreRoutes);

// ========== NOVAS ROTAS COM RESULT MONAD ==========
// Rota para demonstrar Result Monad em ação
router.post("/players/monad", playerController.createWithMonad);
// Rota para demonstrar acúmulo de erros
router.post("/players/errors", playerController.createWithErrorAccumulation);
// Rota para demonstrar transformação de dados
router.post("/players/transform", playerController.createWithTransformation);

export default router;
