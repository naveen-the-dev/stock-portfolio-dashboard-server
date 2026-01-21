import express from "express";
import {
  buyLot,
  getLots,
  updateLot,
  deleteLot,
} from "../controllers/lot.controller.js";

const router = express.Router();

router.post("/buy", buyLot);
router.get("/:symbol", getLots);
router.put("/:id", updateLot);
router.delete("/:id", deleteLot);

export default router;
