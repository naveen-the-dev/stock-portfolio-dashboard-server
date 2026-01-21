import CorporateAction from "../models/CorporateAction.js";
import Lot from "../models/Lot.js";

export const applyBonus = async (req, res) => {
  const { symbol, ratio, recordDate } = req.body;
  console.log(ratio);
  
  // ------------------------------
  // 1. Parse ratio (a:b)
  // ------------------------------
  const [holdingPart, bonusPart] = ratio.split(":").map(Number);

  if (!bonusPart || !holdingPart) {
    return res.status(400).json({ message: "Invalid bonus ratio" });
  }

  // ------------------------------
  // 2. Normalize record date
  // ------------------------------
  const record = recordDate ? new Date(recordDate) : new Date();
  record.setHours(0, 0, 0, 0);

  // ------------------------------
  // 3. Eligible holdings (on record date)
  // ------------------------------
  const lots = await Lot.find({
    symbol,
    // effectiveDate: { $lte: record },
    remainingQty: { $gt: 0 },
  });
  
  if (lots.length === 0) {
    return res.status(400).json({
      message: "No eligible holdings for bonus",
    });
  }

  // ------------------------------
  // 4. Calculate total quantity
  // ------------------------------
  const totalSharesBefore = lots.reduce(
    (sum, lot) => sum + lot.remainingQty,
    0
  );
  
  const bonusShares = Math.floor((totalSharesBefore * bonusPart) / holdingPart);

  if (bonusShares <= 0) {
    return res.status(400).json({
      message: "Bonus quantity is zero",
    });
  }

  // ------------------------------
  // 5. Create corporate action (ledger)
  // ------------------------------
  const action = await CorporateAction.create({
    symbol,
    actionType: "BONUS",
    recordDate: record,
    details: {
      ratio,
      totalSharesBefore,
      bonusShares,
    },
  });

  // ------------------------------
  // 6. Create SINGLE bonus lot
  // ------------------------------
  const bonusLot = await Lot.create({
    symbol,
    sourceType: "BONUS",
    originalQty: bonusShares,
    remainingQty: bonusShares,
    buyPrice: 0,
    corporateActionId: action._id,
    broker: "Zerodha",
  });

  // ------------------------------
  // 7. Response
  // ------------------------------
  res.json({
    message: "Bonus applied successfully",
    actionId: action._id,
    symbol,
    ratio,
    totalSharesBefore,
    bonusShares,
    bonusLotId: bonusLot._id,
  });
};
