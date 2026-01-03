import express from "express";
import {
  createStock,
  getStocks,
  refreshStockPrices,
  getStockDetails,
} from "../controllers/stock.controller.js";

const router = express.Router();

router.post("/", createStock);
router.get("/", getStocks);
router.post("/refresh-prices", refreshStockPrices);
router.get("/:id/details", getStockDetails);

export default router;
