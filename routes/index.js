import express from "express";
import holdingRoutes from "./holdings.routes.js";
import transactionRoutes from "./transactions.routes.js";
import stockRoutes from "./stock.routes.js";

const router = express.Router();

router.use("/holdings", holdingRoutes);
router.use("/transactions", transactionRoutes);
router.use("/stocks", stockRoutes);

export default router;
