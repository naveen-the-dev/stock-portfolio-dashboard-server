import CorporateAction from "../models/CorporateAction.js";
import Lot from "../models/Lot.js";

export const applyRightsIssue = async (req, res) => {
  try {
    const {
      symbol,
      ratio, // "1:5"
      subscriptionPrice,
      subscribeQty,
      recordDate,
    } = req.body;

    if (!symbol || !ratio || !subscriptionPrice || !subscribeQty) {
      return res.status(400).json({ message: "Invalid rights input" });
    }

    // ------------------------------
    // 1. Parse ratio
    // ------------------------------
    const [to, from] = ratio.split(":").map(Number);
    if (!to || !from) {
      return res.status(400).json({ message: "Invalid rights ratio" });
    }

    // ------------------------------
    // 2. Normalize record date
    // ------------------------------
    const record = recordDate ? new Date(recordDate) : new Date();
    record.setHours(0, 0, 0, 0);

    // ------------------------------
    // 3. Fetch eligible holdings
    // ------------------------------
    const lots = await Lot.find({
      symbol,
      status: "OPEN",
      remainingQty: { $gt: 0 },
    });

    if (!lots.length) {
      return res.status(400).json({
        message: "No holdings for rights eligibility",
      });
    }

    // ------------------------------
    // 4. Calculate entitlement
    // ------------------------------
    const totalHeld = lots.reduce((sum, lot) => sum + lot.remainingQty, 0);

    const entitledQty = Math.floor(totalHeld / from) * to;

    if (entitledQty <= 0) {
      return res.status(400).json({
        message: "Rights entitlement is zero",
      });
    }

    if (subscribeQty > entitledQty) {
      return res.status(400).json({
        message: "Subscribe quantity exceeds entitlement",
      });
    }

    // ------------------------------
    // 5. Create corporate action (ledger)
    // ------------------------------
    const action = await CorporateAction.create({
      symbol,
      actionType: "RIGHTS",
      recordDate: record,
      details: {
        ratio,
        subscriptionPrice,
        entitledQty,
        subscribedQty: subscribeQty,
      },
    });

    // ------------------------------
    // 6. Create RIGHTS lot
    // ------------------------------
    const rightsLot = await Lot.create({
      symbol,
      sourceType: "RIGHTS",
      corporateActionId: action._id,

      originalQty: subscribeQty,
      remainingQty: subscribeQty,
      buyPrice: subscriptionPrice,

      broker: "Zerodha",
      status: "OPEN",
    });

    res.json({
      message: "Rights issue applied successfully",
      actionId: action._id,
      symbol,
      ratio,
      entitledQty,
      subscribedQty: subscribeQty,
      cashOutflow: subscribeQty * subscriptionPrice,
      rightsLotId: rightsLot._id,
    });
  } catch (err) {
    console.error("Rights issue error:", err);
    res.status(500).json({
      message: "Failed to apply rights issue",
    });
  }
};
