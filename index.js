import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import apiRoutes from "./routes/index.js";
import dotenv from "dotenv";
import { errorHandler } from "./middlewares/error.middleware.js";





dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend is running");
});

app.use("/api", apiRoutes);



mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));


app.listen(5000, () => {
  console.log("Backend running on port 5000");
});

app.use(errorHandler);
