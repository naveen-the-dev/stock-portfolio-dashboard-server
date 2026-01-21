import CorporateAction from "../models/CorporateAction.js";
import Lot from "../models/Lot.js";

export const applyDemerger = async (req, res) => {
  try {
    const {
      parentSymbol,
      parentContinues,
      children, // [{ symbol, ratio: "1:2", costPercent: 30 }]
      recordDate,
    } = req.body;

    if (!parentSymbol || !children?.length) {
      return res.status(400).json({ message: "Invalid demerger input" });
    }

    // ------------------------------
    // 1. Validate cost allocation
    // ------------------------------
    const totalChildPercent = children.reduce(
      (sum, c) => sum + c.costPercent,
      0
    );

    if (totalChildPercent > 100) {
      return res.status(400).json({
        message: "Total costPercent exceeds 100%",
      });
    }

    if (!parentContinues && totalChildPercent !== 100) {
      return res.status(400).json({
        message: "If parent ceases, children costPercent must total 100%",
      });
    }

    // ------------------------------
    // 2. Normalize record date
    // ------------------------------
    const record = recordDate ? new Date(recordDate) : new Date();
    record.setHours(0, 0, 0, 0);

    // ------------------------------
    // 3. Fetch parent lots
    // ------------------------------
    await Lot.updateMany(
      {
        symbol: parentSymbol,
        status: "OPEN",
        remainingQty: { $gt: 0 },
      },
      {
        $set: {
          remainingQty: 0,
          status: "CLOSED",
        },
      },
      { session }
    );

    if (!parentLots.length) {
      return res.status(400).json({
        message: "No parent holdings for demerger",
      });
    }

    // ------------------------------
    // 4. Parent totals
    // ------------------------------
    const parentShares = parentLots.reduce(
      (sum, lot) => sum + lot.remainingQty,
      0
    );

    const parentInvested = parentLots.reduce(
      (sum, lot) => sum + lot.remainingQty * lot.buyPrice,
      0
    );

    // ------------------------------
    // 5. Create corporate action
    // ------------------------------
    const action = await CorporateAction.create({
      symbol: parentSymbol,
      actionType: "DEMERGER",
      recordDate: record,
      details: {
        parentSymbol,
        parentContinues,
        parentShares,
        parentInvested,
        children,
      },
    });

    // ------------------------------
    // 6. Close parent lots
    // ------------------------------
    await Lot.updateMany(
      { symbol: parentSymbol, status: "OPEN" },
      { $set: { status: "CLOSED" } }
    );

    // ------------------------------
    // 7. Create child lots
    // ------------------------------
    for (const child of children) {
      const [from, to] = child.ratio.split(":").map(Number);

      if (!from || !to) {
        return res.status(400).json({
          message: `Invalid ratio for ${child.symbol}`,
        });
      }

      const childShares = Math.floor((parentShares * to) / from);

      if (childShares <= 0) continue;

      const allocatedValue = (parentInvested * child.costPercent) / 100;

      const childBuyPrice = allocatedValue / childShares;
      console.log(child);
      
      console.log({
        symbol: child.symbol,
        sourceType: "DEMERGER",
        corporateActionId: action._id,

        originalQty: childShares,
        remainingQty: childShares,
        buyPrice: childBuyPrice,

        broker: "Zerodha",
        status: "OPEN",
      });
        console.log('---------------------------------------');
        
      await Lot.create({
        symbol: child.symbol,
        sourceType: "DEMERGER",
        corporateActionId: action._id,

        originalQty: childShares,
        remainingQty: childShares,
        buyPrice: childBuyPrice,

        broker: "Zerodha",
        status: "OPEN",
      });
    }

    // ------------------------------
    // 8. Re-create parent lot (if continues)
    // ------------------------------
    if (parentContinues) {
      const parentRemainingPercent = 100 - totalChildPercent;
      const parentRemainingValue =
        (parentInvested * parentRemainingPercent) / 100;

      const parentBuyPrice = parentRemainingValue / parentShares;
      console.log("===============================");
      
      console.log({
        symbol: parentSymbol,
        sourceType: "DEMERGER",
        corporateActionId: action._id,

        originalQty: parentShares,
        remainingQty: parentShares,
        buyPrice: parentBuyPrice,

        broker: "Zerodha",
        status: "OPEN",
      });
      
      await Lot.create({
        symbol: parentSymbol,
        sourceType: "DEMERGER",
        corporateActionId: action._id,

        originalQty: parentShares,
        remainingQty: parentShares,
        buyPrice: parentBuyPrice,

        broker: "Zerodha",
        status: "OPEN",
      });
    }

    res.json({
      message: "Demerger applied successfully",
      actionId: action._id,
      parentSymbol,
      parentContinues,
      children,
    });
  } catch (err) {
    console.error("Demerger error:", err);
    res.status(500).json({
      message: "Failed to apply demerger",
    });
  }
};
