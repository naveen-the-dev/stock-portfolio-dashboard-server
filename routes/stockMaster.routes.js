import express from "express";
import {
  createStock,
  listStocks,
  updateStock,
  deleteStock,
} from "../controllers/stockMaster.controller.js";

const router = express.Router();

router.post("/", createStock);
router.get("/", listStocks);
router.put("/:id", updateStock);
router.delete("/:id", deleteStock);

export default router;
