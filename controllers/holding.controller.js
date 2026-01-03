import Holding from "../models/Holding.js";
import Stock from "../models/Stock.js";

/* =====================================================
   GET ALL HOLDINGS (WITH STOCK DETAILS)
===================================================== */
export const getHoldings = async (req, res) => {
  try {
    const holdings = await Holding.find().populate(
      "stockId",
      "symbol name sector latestPrice"
    );
    
    const response = holdings.map((h) => {
      const invested = h.quantity * h.avgPrice;
      const currentValue = h.quantity * (h.stockId.latestPrice || 0);
      const pl = currentValue - invested;

      return {
        id: h._id,
        stockId: h.stockId._id,
        symbol: h.stockId.symbol,
        name: h.stockId.name,
        sector: h.stockId.sector,

        quantity: h.quantity,
        avgPrice: h.avgPrice,

        invested,
        currentValue,
        pl,
        plPercent: invested ? ((pl / invested) * 100).toFixed(2) : 0,
      };
    });

    res.json(response);
  } catch (err) {
    console.error("GET HOLDINGS ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

/* =====================================================
   GET SINGLE HOLDING BY STOCK
===================================================== */
export const getHoldingByStock = async (req, res) => {
  try {
    const { stockId } = req.params;

    const holding = await Holding.findOne({ stockId }).populate(
      "stockId",
      "symbol name sector latestPrice"
    );

    if (!holding) {
      return res.status(404).json({ message: "Holding not found" });
    }

    const invested = holding.quantity * holding.avgPrice;
    const currentValue = holding.quantity * (holding.stockId.latestPrice || 0);
    const pl = currentValue - invested;

    res.json({
      stockId: holding.stockId._id,
      symbol: holding.stockId.symbol,
      name: holding.stockId.name,
      sector: holding.stockId.sector,

      quantity: holding.quantity,
      avgPrice: holding.avgPrice,

      invested,
      currentValue,
      pl,
      plPercent: invested ? ((pl / invested) * 100).toFixed(2) : 0,
    });
  } catch (err) {
    console.error("GET HOLDING ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};
