import CorporateAction from "../models/CorporateAction.js";
import Lot from "../models/Lot.js";

export const applyDividend = async (req, res) => {
  const { symbol, exDate, dividendPerShare, kind = "INTERIM" } = req.body;

  // ------------------------------
  // 1. Normalize ex-date
  // ------------------------------
  const ex = new Date(exDate);
  ex.setHours(0, 0, 0, 0);

  // ------------------------------
  // 2. Find eligible holdings (ON ex-date)
  // ------------------------------
  const lots = await Lot.find({
    symbol,
    effectiveDate: { $lte: ex }, // IMPORTANT
    remainingQty: { $gt: 0 },
  });

  if (lots.length === 0) {
    return res.status(400).json({
      message: "No eligible holdings for dividend",
    });
  }

  // ------------------------------
  // 3. Aggregate shares
  // ------------------------------
  const totalShares = lots.reduce((sum, lot) => sum + lot.remainingQty, 0);

  const totalAmount = totalShares * dividendPerShare;

  // ------------------------------
  // 4. Create corporate action (SINGLE SOURCE OF TRUTH)
  // ------------------------------
  const action = await CorporateAction.create({
    symbol,
    actionType: "DIVIDEND",
    exDate: ex,
    details: {
      dividendPerShare,
      totalShares,
      totalAmount,
      kind,
    },
  });

  // ------------------------------
  // 5. Response
  // ------------------------------
  res.json({
    message: "Dividend applied successfully",
    actionId: action._id,
    symbol,
    kind,
    exDate: ex,
    totalShares,
    dividendPerShare,
    totalAmount,
  });
};
