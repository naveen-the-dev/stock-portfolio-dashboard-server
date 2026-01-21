import Lot from "../models/Lot.js";
import StockMaster from "../models/StockMaster.js";

/**
 * BUY
 */
export async function buyLot(req, res) {
  const { symbol, buyDate, buyPrice, originalQty, broker } = req.body;

  const stock = await StockMaster.findOne({
    symbol: symbol.toUpperCase(),
    active: true,
  });

  if (!stock) {
    return res.status(400).json({
      success: false,
      message: "Stock not allowed",
    });
  }
 
  
  const lot = await Lot.create({
    symbol: stock.symbol,
    buyDate,
    buyPrice,
    originalQty: originalQty,
    remainingQty: originalQty,
    broker,
  });

  res.status(201).json(lot);
}

/**
 * LIST LOTS
 */
export async function getLots(req, res) {
  const lots = await Lot.find({ symbol: req.params.symbol }).sort({
    buyDate: 1,
  });
  res.json(lots);
}

/**
 * UPDATE BUY (ONLY UNUSED)
 */
export async function updateLot(req, res) {
  const lot = await Lot.findById(req.params.id);

  if (!lot) {
    return res.status(404).json({ message: "Buy not found" });
  }

  if (lot.remainingQty !== lot.originalQty) {
    return res.status(400).json({
      message: "Cannot edit buy after it has been used in a sell",
    });
  }

  const { buyPrice, qty, buyDate, broker, orderId } = req.body;

  if (buyPrice !== undefined) lot.buyPrice = buyPrice;
  if (buyDate !== undefined) lot.buyDate = buyDate;
  if (qty !== undefined) {
    lot.originalQty = qty;
    lot.remainingQty = qty;
  }
  if (broker !== undefined) lot.broker = broker;
  if (orderId !== undefined) lot.orderId = orderId;

  await lot.save();
  res.json(lot);
}

/**
 * DELETE BUY (ONLY UNUSED)
 */
export async function deleteLot(req, res) {
  const lot = await Lot.findById(req.params.id);

  if (lot.remainingQty !== lot.originalQty) {
    return res.status(400).json({
      message: "Cannot delete a used buy",
    });
  }

  await lot.deleteOne();
  res.json({ success: true });
}
