import mongoose from "mongoose";

const lotSchema = new mongoose.Schema(
  {
    symbol: { type: String, required: true, index: true },
    sourceType: { type: String, default: "BUY", index: true },
    corporateActionId: { type: mongoose.Schema.Types.ObjectId,  },
    buyDate: { type: Date, default: new Date() },
    buyPrice: { type: Number, required: true },

    originalQty: { type: Number, required: true },
    remainingQty: { type: Number, required: true },

    status: {
      type: String,
      enum: ["OPEN", "CLOSED"],
      default: "OPEN",
    },

    broker: String,
  },
  { timestamps: true }
);

export default mongoose.model("Lot", lotSchema);
