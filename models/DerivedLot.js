import mongoose from "mongoose";

const DerivedLotSchema = new mongoose.Schema(
  {
    source: {
      type: String,
      enum: ["DIVIDEND_REINVEST", "BONUS", "RIGHTS", "DEMERGER"],
      required: true,
    },

    symbol: { type: String, required: true },
    parentLotIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Lot" }],

    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    investedAmount: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("DerivedLot", DerivedLotSchema);
