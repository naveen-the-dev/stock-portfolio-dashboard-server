// import Lot from "../models/Lot.js";
// import Stock from "../models/Stock.js";
// import { getCurrentPrice } from "./price.service.js";

// export async function buildPortfolio() {
//   const pipeline = [
//     { $match: { status: "OPEN" } },
//     {
//       $group: {
//         _id: "$symbol",
//         totalQty: { $sum: "$remainingQty" },
//         investedAmount: {
//           $sum: { $multiply: ["$remainingQty", "$buyPrice"] },
//         },
//       },
//     },
//   ];

//   const rows = await Lot.aggregate(pipeline);
//   const result = [];

//   for (const row of rows) {
//     const avgBuyPrice = row.investedAmount / row.totalQty;
//     const price = await getCurrentPrice(row._id);

//     result.push({
//       symbol: row._id,
//       totalQty: row.totalQty,
//       avgBuyPrice,
//       investedAmount: row.investedAmount,
//       currentPrice: price,
//       marketValue: price * row.totalQty,
//       unrealizedPL: price * row.totalQty - row.investedAmount,
//     });

//     await Stock.updateOne(
//       { symbol: row._id },
//       {
//         $set: {
//           totalQty: row.totalQty,
//           avgBuyPrice,
//           investedAmount: row.investedAmount,
//         },
//       },
//       { upsert: true }
//     );
//   }

//   return result;
// }



import Lot from "../models/Lot.js";
import SellTransaction from "../models/SellTransaction.js";
import DerivedLot from "../models/DerivedLot.js";
import LotAdjustment from "../models/LotAdjustment.js";
import MarketPrice from "../models/MarketPrice.js";

export const buildPortfolio = async () => {
  const lots = await Lot.find({ remainingQty: { $gt: 0 } }).lean();
  const derivedLots = await DerivedLot.find().lean();
  const adjustments = await LotAdjustment.find().lean();
  const prices = await MarketPrice.find().lean();

  const priceMap = {};
  prices.forEach((p) => (priceMap[p.symbol] = p.price));

  const portfolio = {};

  // -------------------------
  // 1. BUY LOTS
  // -------------------------
  for (const lot of lots) {
    if (!portfolio[lot.symbol]) {
      portfolio[lot.symbol] = {
        symbol: lot.symbol,
        quantity: 0,
        invested: 0,
      };
    }

    portfolio[lot.symbol].quantity += lot.remainingQty;
    portfolio[lot.symbol].invested += lot.totalCost;
  }

  // -------------------------
  // 2. DERIVED LOTS (Reinvest / Rights / Demerger)
  // -------------------------
  for (const d of derivedLots) {
    if (!portfolio[d.symbol]) {
      portfolio[d.symbol] = {
        symbol: d.symbol,
        quantity: 0,
        invested: 0,
      };
    }

    portfolio[d.symbol].quantity += d.quantity;
    portfolio[d.symbol].invested += d.investedAmount;
  }

  // -------------------------
  // 3. BONUS
  // -------------------------
  adjustments
    .filter((a) => a.type === "BONUS")
    .forEach((a) => {
      const entry = portfolio[a.symbol];
      if (entry) {
        entry.quantity += a.bonusShares;
      }
    });

  // -------------------------
  // 4. SPLIT
  // -------------------------
  adjustments
    .filter((a) => a.type === "SPLIT")
    .forEach((a) => {
      const entry = portfolio[a.symbol];
      if (entry) {
        const factor = a.splitFrom / a.splitTo;
        entry.quantity *= factor;
        entry.invested = entry.invested; // value unchanged
      }
    });

  // -------------------------
  // 5. FINAL CALCULATION
  // -------------------------
  const result = [];

  for (const symbol in portfolio) {
    const p = portfolio[symbol];
    const currentPrice = priceMap[symbol] || 0;

    const currentValue = p.quantity * currentPrice;
    const pnl = currentValue - p.invested;

    result.push({
      symbol,
      quantity: +p.quantity.toFixed(4),
      invested: +p.invested.toFixed(2),
      currentPrice,
      currentValue: +currentValue.toFixed(2),
      pnl: +pnl.toFixed(2),
      pnlPercent: p.invested ? +((pnl / p.invested) * 100).toFixed(2) : 0,
    });
  }

  return result;
};
