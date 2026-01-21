import express from "express";
import { applyDividend } from "../controllers/dividend.controller.js";
import { applyBonus } from "../controllers/bonus.controller.js";
import { applySplit } from "../controllers/split.controller.js";
import { applyDemerger } from "../controllers/demerger.controller.js";
import {
  applyRightsIssue,
  
} from "../controllers/rights.controller.js";
import { listCorporateActions } from "../controllers/corporateActions.controller.js";

const router = express.Router();

/**
 * ================= LIST =================
 * Used by Corporate Actions page
 */
router.get("/", listCorporateActions);

/**
 * ================= DIVIDEND =================
 */
router.post("/dividend", applyDividend);

/**
 * ================= BONUS =================
 */
router.post("/bonus/apply", applyBonus);

/**
 * ================= SPLIT =================
 */
router.post("/split/apply", applySplit);

/**
 * ================= DEMERGER =================
 */
router.post("/demerger/apply", applyDemerger);

/**
 * ================= RIGHTS =================
 */
router.post("/rights/apply", applyRightsIssue);

export default router;
