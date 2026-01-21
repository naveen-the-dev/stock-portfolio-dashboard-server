import Lot from "../models/Lot.js";
import SellTransaction from "../models/SellTransaction.js";

export async function fifoSell({ symbol, sellQty, sellPrice, charges = 0 }) {
  let remaining = sellQty;
  let realizedPL = 0;
  const consumedLots = [];

  const lots = await Lot.find({ symbol, status: "OPEN" }).sort({ buyDate: 1 });
  
  for (const lot of lots) {
    if (remaining <= 0) break;
    
    const qtyFromLot = Math.min(lot.remainingQty, remaining);

    realizedPL += (sellPrice - lot.buyPrice) * qtyFromLot;

    lot.remainingQty -= qtyFromLot;
    if (lot.remainingQty === 0) lot.status = "CLOSED";
    
    await lot.save();
    

    consumedLots.push({
      lotId: lot._id,
      buyPrice: lot.buyPrice,
      qtyFromLot,
    });

    remaining -= qtyFromLot;
  }

  if (remaining > 0) {
    throw new Error("Not enough quantity to sell");
  }

  const netPL = realizedPL - charges;

  return SellTransaction.create({
    symbol,
    sellDate: new Date(),
    sellPrice,
    qtySold: sellQty,
    consumedLots,
    realizedPL,
    charges,
    netPL,
  });
}
