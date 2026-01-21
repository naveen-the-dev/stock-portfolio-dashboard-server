import CorporateAction from "../models/CorporateAction.js";
import Lot from "../models/Lot.js";

export const applySplit = async (req, res) => {
  try {
    const { symbol, from, to, recordDate } = req.body;
console.log({ symbol, from, to, recordDate });

    // ------------------------------
    // 1. Validate split ratio
    // ------------------------------
    if (!symbol || !from || !to || from <= 0 || to <= 0) {
      return res.status(400).json({
        message: "Invalid split input",
      });
    }

    // ------------------------------
    // 2. Normalize record date
    // ------------------------------
    const record = recordDate ? new Date(recordDate) : new Date();
    record.setHours(0, 0, 0, 0);

    // ------------------------------
    // 3. Fetch eligible lots
    // ------------------------------
    const lots = await Lot.find({
      symbol,
      status: "OPEN",
      remainingQty: { $gt: 0 },
    });

    if (!lots.length) {
      return res.status(400).json({
        message: "No eligible holdings for split",
      });
    }

    // ------------------------------
    // 4. Calculate quantities & value
    // ------------------------------
    const totalSharesBefore = lots.reduce(
      (sum, lot) => sum + lot.remainingQty,
      0
    );

    const totalInvestedBefore = lots.reduce(
      (sum, lot) => sum + lot.remainingQty * lot.buyPrice,
      0
    );

    const totalSharesAfter = Math.floor((totalSharesBefore * to) / from);

    if (totalSharesAfter <= 0) {
      return res.status(400).json({
        message: "Invalid split calculation",
      });
    }

    // ------------------------------
    // 5. New average buy price
    // ------------------------------
    const newAvgBuyPrice = totalInvestedBefore / totalSharesAfter;

    // ------------------------------
    // 6. Create corporate action
    // ------------------------------
    const action = await CorporateAction.create({
      symbol,
      actionType: "SPLIT",
      recordDate: record,
      details: {
        from,
        to,
        totalSharesBefore,
        totalSharesAfter,
        newAvgBuyPrice,
      },
    });

    // ------------------------------
    // 7. Close old lots
    // ------------------------------
    await Lot.updateMany(
      {
        symbol,
        status: "OPEN",
      },
      {
        $set: {
          remainingQty: 0,
          status: "CLOSED",
        },
      }
    );

    // ------------------------------
    // 8. Create SPLIT lot
    // ------------------------------
    const splitLot = await Lot.create({
      symbol,
      sourceType: "SPLIT",
      corporateActionId: action._id,

      buyPrice: newAvgBuyPrice,
      originalQty: totalSharesAfter,
      remainingQty: totalSharesAfter,

      broker: "Zerodha",
      status: "OPEN",
    });

    // ------------------------------
    // 9. Response
    // ------------------------------
    res.json({
      message: "Split applied successfully",
      actionId: action._id,
      symbol,
      from,
      to,
      totalSharesBefore,
      totalSharesAfter,
      newAvgBuyPrice,
      splitLotId: splitLot._id,
    });
  } catch (err) {
    console.error("Split error:", err);
    res.status(500).json({
      message: "Failed to apply split",
    });
  }
};
