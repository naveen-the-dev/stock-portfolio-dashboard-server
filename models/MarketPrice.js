import mongoose from "mongoose";

const marketPriceSchema = new mongoose.Schema(
  {
    symbol: { type: String, required: true, unique: true },
    price: { type: Number, required: true },
    updatedAt: { type: Date, required: true },
  },
  { versionKey: false }
);

export default mongoose.model("MarketPrice", marketPriceSchema);
