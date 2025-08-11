import { Router } from "express";
import { PlayerController } from "../controllers";

const router = Router();
const playerController = new PlayerController();

router.get("/", (req, res) => playerController.getAll(req, res));
router.post("/", (req, res) => playerController.create(req, res));
router.get("/:id", (req, res) => playerController.getById(req, res));
router.put("/:id", (req, res) => playerController.update(req, res));
router.delete("/:id", (req, res) => playerController.delete(req, res));

export default router;
