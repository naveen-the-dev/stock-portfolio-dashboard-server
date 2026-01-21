import app from "./app.js";
import { connectDB } from "./config/db.js";
import { ENV } from "./config/env.js";

async function startServer() {
  try {
    console.log("🔄 Starting server...");

    // Connect MongoDB
    await connectDB();
    console.log("🟢 MongoDB connection established");

    // Start Express server
    app.listen(ENV.PORT, () => {
      console.log("🚀 Server started successfully");
      console.log(`🌐 Environment : ${ENV.NODE_ENV}`);
      console.log(`📡 Listening on port : ${ENV.PORT}`);
    });
  } catch (error) {
    console.error("🔴 Server failed to start");
    console.error(error);
    process.exit(1);
  }
}

startServer();
