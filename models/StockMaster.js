import mongoose from "mongoose";

const stockMasterSchema = new mongoose.Schema(
  {
    symbol: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    exchange: {
      type: String,
      default: "NSE",
      uppercase: true,
      trim: true,
    },

    // 🔥 NEW
    sector: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },

    // optional but future-proof
    industry: {
      type: String,
      trim: true,
    },

    active: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("StockMaster", stockMasterSchema);
