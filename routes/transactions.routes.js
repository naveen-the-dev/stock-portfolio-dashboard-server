import express from "express";
import {
  addTransaction,
  editTransaction,
  deleteTransaction,
  getTransactions,
  getTransactionsByStock,
} from "../controllers/transaction.controller.js";

const router = express.Router();

router.post("/", addTransaction);
router.put("/:id", editTransaction);
router.delete("/:id", deleteTransaction);

router.get("/", getTransactions);
router.get("/stock/:stockId", getTransactionsByStock);

export default router;
