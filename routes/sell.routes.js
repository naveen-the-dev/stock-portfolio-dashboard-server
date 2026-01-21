import express from "express";
import { sellStock, sellHistory } from "../controllers/sell.controller.js";

const router = express.Router();

router.post("/", sellStock);
router.get("/", sellHistory);

export default router;
