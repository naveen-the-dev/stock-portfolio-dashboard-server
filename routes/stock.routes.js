import express from "express";
import {
  getPortfolio,
  getOpenLotsByStock,
} from "../controllers/stock.controller.js";

const router = express.Router();

router.get("/", getPortfolio);
router.get("/:symbol/open-lots", getOpenLotsByStock);

export default router;
