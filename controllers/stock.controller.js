import Stock from "../models/Stock.js";
import Holding from "../models/Holding.js";
import Transaction from "../models/Transaction.js";
import { fetchFinnhubPrices } from "../services/finnhubPrice.service.js";

/* =====================================================
   CREATE STOCK
===================================================== */
export const createStock = async (req, res) => {
  try {
    const { symbol, name, sector } = req.body;

    if (!symbol || !name || !sector) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const exists = await Stock.findOne({ symbol });
    if (exists) {
      return res.status(409).json({ message: "Stock already exists" });
    }

    const stock = await Stock.create({
      symbol,
      name,
      sector,
    });

    res.status(201).json(stock);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =====================================================
   GET ALL STOCKS
===================================================== */
export const getStocks = async (req, res) => {
  try {
    const stocks = await Stock.find().sort({ name: 1 });
    res.json(stocks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =====================================================
   REFRESH STOCK PRICES (STALE CHECK)
===================================================== */
const STALE_MINUTES = 240;

export const refreshStockPrices = async (req, res) => {
  try {
    const stocks = await Stock.find();
    const now = Date.now();

    const staleStocks = stocks.filter((s) => {
      if (!s.priceUpdatedAt) return true;
      return (now - s.priceUpdatedAt.getTime()) / 60000 > STALE_MINUTES;
    });

    if (!staleStocks.length) {
      return res.json({ updated: 0, message: "Prices are fresh" });
    }

    const symbols = staleStocks.map((s) => s.symbol);
    
    const prices = await fetchFinnhubPrices(symbols);

    

    let updated = 0;

    for (const stock of staleStocks) {
      const p = prices[stock.symbol];
      if (!p) continue;

      stock.latestPrice = p.price;
      stock.priceUpdatedAt = p.time;
      await stock.save();
      updated++;
    }

    res.json({ updated, symbols });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =====================================================
   STOCK DETAILS (JOIN STOCK + HOLDING + TRANSACTIONS)
===================================================== */
export const getStockDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const stock = await Stock.findById(id);
    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    const holding = await Holding.findOne({ stockId: id });
    const transactions = await Transaction.find({ stockId: id }).sort({
      createdAt: -1,
    });

    const qty = holding?.quantity || 0;
    const avgPrice = holding?.avgPrice || 0;
    const invested = qty * avgPrice;
    const currentValue = qty * (stock.latestPrice || 0);
    const pl = currentValue - invested;

    res.json({
      stock,
      holding: {
        quantity: qty,
        avgPrice,
        invested,
        currentValue,
        pl,
        plPercent: invested ? ((pl / invested) * 100).toFixed(2) : 0,
      },
      transactions,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
