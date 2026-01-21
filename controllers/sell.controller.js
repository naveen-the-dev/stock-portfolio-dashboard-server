import StockMaster from "../models/StockMaster.js";
import { fifoSell } from "../services/fifoSell.service.js";
import SellTransaction from "../models/SellTransaction.js";

/**
 * SELL STOCK (FIFO)
 */
export async function sellStock(req, res) {
  try {
    let { symbol, quantity: qty, price: sellPrice , charges = 0 } = req.body;
    
    // 🔒 SANITIZE & CONVERT INPUTS (CRITICAL)
    symbol = symbol?.toUpperCase();
    qty = Number(qty);
    sellPrice = Number(sellPrice);
    charges = Number(charges);

    // ❌ VALIDATION
    if (!symbol) {
      return res.status(400).json({ message: "Symbol is required" });
    }

    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ message: "Invalid sell quantity" });
    }

    if (!Number.isFinite(sellPrice) || sellPrice <= 0) {
      return res.status(400).json({ message: "Invalid sell price" });
    }

    if (!Number.isFinite(charges) || charges < 0) {
      return res.status(400).json({ message: "Invalid charges" });
    }

    // 🔍 VALIDATE STOCK MASTER
    const stock = await StockMaster.findOne({
      symbol,
      active: true,
    });

    if (!stock) {
      return res.status(400).json({ message: "Stock not allowed" });
    }

    // 🔁 FIFO SELL
    const tx = await fifoSell({
      symbol: stock.symbol,
      sellQty: qty,
      sellPrice,
      charges,
    });

    return res.status(201).json(tx);
  } catch (error) {
    console.error("❌ SELL ERROR:", error.message);

    return res.status(500).json({
      message: error.message || "Sell operation failed",
    });
  }
}

/**
 * SELL HISTORY
 */
export async function sellHistory(req, res) {
  try {
    const data = await SellTransaction.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch sell history" });
  }
}
