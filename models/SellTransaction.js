import mongoose from "mongoose";

const sellTransactionSchema = new mongoose.Schema(
  {
    symbol: { type: String, required: true },

    sellDate: { type: Date, required: true },
    sellPrice: { type: Number, required: true },
    qtySold: { type: Number, required: true },

    consumedLots: [
      {
        lotId: mongoose.Schema.Types.ObjectId,
        buyPrice: Number,
        qtyFromLot: Number,
      },
    ],

    realizedPL: { type: Number, required: true },
    charges: { type: Number, default: 0 },
    netPL: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("SellTransaction", sellTransactionSchema);
