import mongoose from "mongoose";

const LotAdjustmentSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["BONUS", "SPLIT"], required: true },
    symbol: { type: String, required: true },

    sourceLotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lot",
      required: true,
    },

    ratio: String,

    bonusShares: Number,

    splitFrom: Number,
    splitTo: Number,
  },
  { timestamps: true }
);

export default mongoose.model("LotAdjustment", LotAdjustmentSchema);
