import mongoose from "mongoose";

const CorporateActionSchema = new mongoose.Schema(
  {
    symbol: { type: String, required: true, index: true },

    actionType: {
      type: String,
      enum: ["DIVIDEND", "BONUS", "SPLIT", "DEMERGER", "RIGHTS"],
      required: true,
    },

    exDate: { type: Date,  },
    recordDate: { type: Date },

    details: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("CorporateAction", CorporateActionSchema);
