import { Router } from "express";
import playerRoutes from "./playerRoutes";
import gameRoutes from "./gameRoutes";
import cardRoutes from "./cardRoutes";
import scoreRoutes from "./scoreRoutes";

const router = Router();

router.use("/players", playerRoutes);
router.use("/games", gameRoutes);
router.use("/cards", cardRoutes);
router.use("/scores", scoreRoutes);

export default router;
