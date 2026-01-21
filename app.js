import express from "express";
import cors from "cors";

// Routes
import stockMasterRoutes from "./routes/stockMaster.routes.js";
import lotRoutes from "./routes/lot.routes.js";
import sellRoutes from "./routes/sell.routes.js";
import dividendRoutes from "./routes/dividend.routes.js";
import stockRoutes from "./routes/stock.routes.js";
import transactionRoutes from "./routes/transaction.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import corporateActionsRoutes from "./routes/corporateActions.routes.js";
import portfolioRoutes from "./routes/portfolio.routes.js";

// Middlewares
// import notFound from "./middlewares/notFound.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";

const app = express();

/**
 * -------------------------
 * GLOBAL MIDDLEWARES
 * -------------------------
 */

// ✅ ALLOW ALL ORIGINS (DEV)
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Parse JSON
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  // console.log(`➡️  ${req.method} ${req.originalUrl}`);
  next();
});

/**
 * -------------------------
 * ROUTES
 * -------------------------
 */

app.use("/stock-master", stockMasterRoutes);
app.use("/lots", lotRoutes);
app.use("/sell", sellRoutes);
app.use("/dividends", dividendRoutes);
app.use("/stocks", stockRoutes);
app.use("/transactions", transactionRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/corporate-actions", corporateActionsRoutes);
app.use("/portfolio", portfolioRoutes);

/**
 * -------------------------
 * ERROR HANDLING
 * -------------------------
 */

// app.use(notFound);
app.use(errorMiddleware);

export default app;
