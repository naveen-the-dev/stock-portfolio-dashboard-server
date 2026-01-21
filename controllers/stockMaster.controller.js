import StockMaster from "../models/StockMaster.js";

/**
 * ===============================
 * CREATE STOCK
 * ===============================
 * Required: symbol, name, sector
 */
export async function createStock(req, res) {
  try {
    const { symbol, name, sector } = req.body;

    if (!symbol || !name || !sector) {
      return res.status(400).json({
        message: "symbol, name and sector are required",
      });
    }

    const exists = await StockMaster.findOne({
      symbol: symbol.toUpperCase(),
    });

    if (exists) {
      return res.status(409).json({
        message: "Stock already exists",
      });
    }

    const stock = await StockMaster.create({
      ...req.body,
      symbol: symbol.toUpperCase(),
    });

    res.status(201).json(stock);
  } catch (err) {
    console.error("createStock error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * ===============================
 * LIST STOCKS
 * ===============================
 * Query params:
 *  - q: search (symbol / name)
 *  - sector: filter by sector
 */
export async function listStocks(req, res) {
  try {
    const q = req.query.q || "";
    const sector = req.query.sector;

    const filter = {
      active: true,
      $or: [
        { symbol: { $regex: q, $options: "i" } },
        { name: { $regex: q, $options: "i" } },
      ],
    };

    if (sector) {
      filter.sector = sector;
    }

    const stocks = await StockMaster.find(filter).sort({ symbol: 1 }).lean();

    res.json(stocks);
  } catch (err) {
    console.error("listStocks error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * ===============================
 * GET SINGLE STOCK (OPTIONAL)
 * ===============================
 */
export async function getStockById(req, res) {
  try {
    const stock = await StockMaster.findById(req.params.id).lean();

    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    res.json(stock);
  } catch (err) {
    console.error("getStockById error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * ===============================
 * UPDATE STOCK
 * ===============================
 */
export async function updateStock(req, res) {
  try {
    const stock = await StockMaster.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    res.json(stock);
  } catch (err) {
    console.error("updateStock error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

/**
 * ===============================
 * SOFT DELETE STOCK
 * ===============================
 */
export async function deleteStock(req, res) {
  try {
    const stock = await StockMaster.findByIdAndUpdate(
      req.params.id,
      { active: false },
      { new: true }
    );

    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    res.json({ success: true });
  } catch (err) {
    console.error("deleteStock error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
}
