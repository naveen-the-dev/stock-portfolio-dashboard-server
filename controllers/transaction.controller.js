import Lot from "../models/Lot.js";
import SellTransaction from "../models/SellTransaction.js";

/**
 * GET /transactions
 * Query params:
 *  - type: BUY | SELL
 *  - range: 7D | 30D | 90D
 */
export async function getTransactions(req, res) {
  try {
    const { type, range } = req.query;

    /* ================= DATE FILTER ================= */

    let dateFilter = null;
    if (range && range !== "ALL") {
      const days = parseInt(range.replace("D", ""));
      const fromDate = new Date();
      fromDate.setDate(fromDate.getDate() - days);
      dateFilter = fromDate;
    }

    const txns = [];

    /* ================= BUY ================= */

    if (!type || type === "BUY") {
      const buyMatch = {};
      if (dateFilter) {
        buyMatch.buyDate = { $gte: dateFilter };
      }

      const buys = await Lot.aggregate([
        { $match: buyMatch },

        {
          $lookup: {
            from: "stockmasters",
            localField: "symbol",
            foreignField: "symbol",
            as: "stock",
          },
        },
        { $unwind: "$stock" },

        {
          $lookup: {
            from: "marketprices",
            localField: "symbol",
            foreignField: "symbol",
            as: "price",
          },
        },
        {
          $unwind: {
            path: "$price",
            preserveNullAndEmptyArrays: true,
          },
        },

        {
          $project: {
            _id: 1,
            type: { $literal: "BUY" },
            date: "$buyDate",
            symbol: "$symbol",
            sector: "$stock.sector",
            quantity: "$originalQty",
            price: "$buyPrice",

            // 🔥 REQUIRED FOR UNREALIZED P&L
            currentPrice: "$price.price",

            pl: { $literal: null },
            broker: "$broker",
          },
        },
      ]);

      txns.push(...buys);
    }

    /* ================= SELL ================= */

    if (!type || type === "SELL") {
      const sellMatch = {};
      if (dateFilter) {
        sellMatch.sellDate = { $gte: dateFilter };
      }

      const sells = await SellTransaction.aggregate([
        { $match: sellMatch },

        {
          $lookup: {
            from: "stockmasters",
            localField: "symbol",
            foreignField: "symbol",
            as: "stock",
          },
        },
        { $unwind: "$stock" },

        {
          $project: {
            _id: 1,
            type: { $literal: "SELL" },
            date: "$sellDate",
            symbol: "$symbol",
            sector: "$stock.sector",
            quantity: "$qtySold",
            price: "$sellPrice",
            pl: "$realizedPL",
          },
        },
      ]);

      txns.push(...sells);
    }

    /* ================= SORT ================= */

    txns.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(txns);
  } catch (err) {
    console.error("getTransactions error:", err);
    res.status(500).json({ message: "Failed to fetch transactions" });
  }
}
