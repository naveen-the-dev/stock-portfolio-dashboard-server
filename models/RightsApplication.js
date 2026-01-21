import mongoose from "mongoose";

const RightsApplicationSchema = new mongoose.Schema(
  {
    symbol: { type: String, required: true },

    eligibleShares: Number,
    rightsRatio: String,

    appliedShares: Number,
    price: Number,

    status: {
      type: String,
      enum: ["APPLIED", "ALLOTTED", "REJECTED"],
      default: "APPLIED",
    },
  },
  { timestamps: true }
);

export default mongoose.model("RightsApplication", RightsApplicationSchema);
