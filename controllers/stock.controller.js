import Lot from "../models/Lot.js";
import StockMaster from "../models/StockMaster.js";
import { getCurrentPrice } from "../services/price.service.js";
import MarketPrice from "../models/MarketPrice.js";

/**
 * ===============================
 * GET /portfolio
 * Holdings summary (OPEN lots only)
 * ===============================
 */
export async function getPortfolio(req, res) {
  try {
    const pipeline = [
      { $match: { status: "OPEN", remainingQty: { $gt: 0 } } },

      // group by stock
      {
        $group: {
          _id: "$symbol",
          totalQty: { $sum: "$remainingQty" },
          investedAmount: {
            $sum: { $multiply: ["$remainingQty", "$buyPrice"] },
          },
        },
      },

      // 🔥 JOIN stock_master
      {
        $lookup: {
          from: "stockmasters",
          localField: "_id",
          foreignField: "symbol",
          as: "stock",
        },
      },
      { $unwind: "$stock" },

      // flatten
      {
        $addFields: {
          symbol: "$_id",
          sector: "$stock.sector",
          industry: "$stock.industry",
          name: "$stock.name",
        },
      },

      { $project: { _id: 0, stock: 0 } },
    ];
    
    const rows = await Lot.aggregate(pipeline);
    const result = [];

    for (const r of rows) {
      const price = await getCurrentPrice(r.symbol);

      result.push({
        symbol: r.symbol,
        name: r.name,
        sector: r.sector,
        industry: r.industry,

        totalQty: r.totalQty,
        avgBuyPrice: r.investedAmount / r.totalQty,
        investedAmount: r.investedAmount,

        currentPrice: price,
        marketValue: price * r.totalQty,
        unrealizedPL: price * r.totalQty - r.investedAmount,
      });
    }

    res.json(result);
  } catch (err) {
    console.error("getPortfolio error:", err);
    res.status(500).json({ message: "Failed to fetch portfolio" });
  }
}

/**
 * ===============================
 * GET /stocks/:symbol/open-lots
 * ===============================
 */
export async function getOpenLotsByStock(req, res) {
  try {
    const { symbol } = req.params;

    // 1️⃣ Get stock meta (sector)
    const stock = await StockMaster.findOne({ symbol }).lean();

    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    // 2️⃣ Get current market price
    const priceDoc = await MarketPrice.findOne({ symbol }).lean();
    const currentPrice = priceDoc?.price ?? 0;

    // 3️⃣ Fetch OPEN lots
    const lots = await Lot.find({
      symbol,
      status: "OPEN",
      remainingQty: { $gt: 0 },
    }).lean();

    // 4️⃣ Derive values
    const openLots = lots.map((lot) => {
      const investedAmount = lot.remainingQty * lot.buyPrice;
      const marketValue = lot.remainingQty * currentPrice;
      const unrealizedPL = marketValue - investedAmount;

      const holdingDays = Math.floor(
        (Date.now() - new Date(lot.buyDate)) / (1000 * 60 * 60 * 24)
      );

      return {
        lotId: lot._id,
        symbol: lot.symbol,

        // 🔥 sector context
        sector: stock.sector,
        industry: stock.industry,
        name: stock.name,

        buyDate: lot.buyDate,
        buyPrice: lot.buyPrice,
        originalQty: lot.originalQty,
        remainingQty: lot.remainingQty,

        investedAmount,
        currentPrice,
        marketValue,
        unrealizedPL,
        holdingDays,

        broker: lot.broker,
      };
    });

    res.json(openLots);
  } catch (err) {
    console.error("getOpenLotsByStock error:", err);
    res.status(500).json({ message: "Failed to fetch open lots" });
  }
}
