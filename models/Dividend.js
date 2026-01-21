import mongoose from "mongoose";

const DividendSchema = new mongoose.Schema(
  {
    corporateActionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CorporateAction",
      required: true,
      index: true,
    },

    symbol: {
      type: String,
      required: true,
      index: true,
    },

    totalShares: {
      type: Number,
      required: true,
    },

    dividendPerShare: {
      type: Number,
      required: true,
    },

    totalAmount: {
      type: Number,
      required: true,
    },

    exDate: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Dividend", DividendSchema);
