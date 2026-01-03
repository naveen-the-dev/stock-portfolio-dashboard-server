import mongoose from "mongoose";

const holdingSchema = new mongoose.Schema(
  {
    stockId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stock",
      required: true,
      unique: true,
    },

    quantity: {
      type: Number,
      required: true,
      default: 0,
    },

    avgPrice: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Holding", holdingSchema);
