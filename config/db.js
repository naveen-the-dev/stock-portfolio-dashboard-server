import mongoose from "mongoose";
import { ENV } from "./env.js";

export async function connectDB() {
  try {
    mongoose.set("strictQuery", true);

    await mongoose.connect(ENV.MONGO_URI);

    console.log("🗄️  MongoDB connected:", mongoose.connection.name);
  } catch (error) {
    console.error("❌ MongoDB connection error");
    console.error(error);
    throw error;
  }
}
