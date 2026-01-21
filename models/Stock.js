import mongoose from "mongoose";

const stockSchema = new mongoose.Schema(
  {
    symbol: { type: String, required: true, unique: true },

    totalQty: { type: Number, required: true },
    avgBuyPrice: { type: Number, required: true },
    investedAmount: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Stock", stockSchema);
