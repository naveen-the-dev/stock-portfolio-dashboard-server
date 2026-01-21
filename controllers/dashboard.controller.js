import Lot from "../models/Lot.js";
import SellTransaction from "../models/SellTransaction.js";
import MarketPrice from "../models/MarketPrice.js";
import StockMaster from "../models/StockMaster.js";

export async function getDashboardSummary(req, res) {
  try {
    /* ================= OPEN LOTS ================= */

    const openLots = await Lot.find({
      status: "OPEN",
      remainingQty: { $gt: 0 },
    }).lean();

    /* ================= REALIZED P&L ================= */
    // Lifetime realized profit till date

    const realizedAgg = await SellTransaction.aggregate([
      {
        $group: {
          _id: null,
          realizedPL: { $sum: "$realizedPL" },
        },
      },
    ]);

    const realizedPL = realizedAgg[0]?.realizedPL || 0;

    if (!openLots.length) {
      return res.json({
        kpis: {
          totalInvested: 0,
          currentValue: 0,
          unrealizedPL: 0,
          unrealizedPLPercent: 0,
          realizedPL,
          holdingsCount: 0,
        },
        sectorAllocation: [],
        sectorPnL: [],
        topHoldings: [],
      });
    }

    /* ================= STOCK META ================= */

    const symbols = [...new Set(openLots.map((l) => l.symbol))];

    const stocks = await StockMaster.find({
      symbol: { $in: symbols },
    }).lean();

    const stockMap = {};
    stocks.forEach((s) => {
      stockMap[s.symbol] = s;
    });

    /* ================= MARKET PRICES ================= */

    const prices = await MarketPrice.find({
      symbol: { $in: symbols },
    }).lean();

    const priceMap = {};
    prices.forEach((p) => {
      priceMap[p.symbol] = p.price;
    });

    /* ================= AGGREGATION ================= */

    let totalInvested = 0;
    let currentValue = 0;

    const sectorMap = {};
    const holdingMap = {};

    for (const lot of openLots) {
      const ltp = priceMap[lot.symbol] || 0;

      const invested = lot.remainingQty * lot.buyPrice;
      const value = lot.remainingQty * ltp;
      const pnl = value - invested;

      totalInvested += invested;
      currentValue += value;

      const stock = stockMap[lot.symbol] || {};
      const sector = stock.sector || "Unknown";

      /* ===== Sector aggregation ===== */
      if (!sectorMap[sector]) {
        sectorMap[sector] = {
          sector,
          invested: 0,
          currentValue: 0,
          unrealizedPL: 0,
        };
      }

      sectorMap[sector].invested += invested;
      sectorMap[sector].currentValue += value;
      sectorMap[sector].unrealizedPL += pnl;

      /* ===== Holding aggregation ===== */
      if (!holdingMap[lot.symbol]) {
        holdingMap[lot.symbol] = {
          symbol: lot.symbol,
          sector,
          invested: 0,
          currentValue: 0,
          unrealizedPL: 0,
        };
      }

      holdingMap[lot.symbol].invested += invested;
      holdingMap[lot.symbol].currentValue += value;
      holdingMap[lot.symbol].unrealizedPL += pnl;
    }

    const unrealizedPL = currentValue - totalInvested;
    const unrealizedPLPercent = totalInvested
      ? (unrealizedPL / totalInvested) * 100
      : 0;

    /* ================= RESPONSE SHAPING ================= */

    const sectorAllocation = Object.values(sectorMap).map((s) => ({
      sector: s.sector,
      invested: s.invested,
      currentValue: s.currentValue,
      weightPercent: currentValue ? (s.currentValue / currentValue) * 100 : 0,
    }));

    const sectorPnL = Object.values(sectorMap).map((s) => ({
      sector: s.sector,
      unrealizedPL: s.unrealizedPL,
    }));

    const topHoldings = Object.values(holdingMap)
      .sort((a, b) => b.currentValue - a.currentValue)
      .slice(0, 5);

    /* ================= FINAL RESPONSE ================= */

    res.json({
      kpis: {
        totalInvested,
        currentValue,
        unrealizedPL,
        unrealizedPLPercent,
        realizedPL,
        holdingsCount: symbols.length,
      },
      sectorAllocation,
      sectorPnL,
      topHoldings,
    });
  } catch (err) {
    console.error("Dashboard summary error:", err);
    res.status(500).json({ message: "Failed to load dashboard summary" });
  }
}
