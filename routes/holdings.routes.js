import express from "express";
import {
  getHoldings,
  getHoldingByStock,
} from "../controllers/holding.controller.js";

const router = express.Router();

router.get("/", getHoldings);
router.get("/stock/:stockId", getHoldingByStock);

export default router;
