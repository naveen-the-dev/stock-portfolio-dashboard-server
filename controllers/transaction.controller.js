import Transaction from "../models/Transaction.js";
import Holding from "../models/Holding.js";
import Stock from "../models/Stock.js";

/* =====================================================
   HELPER: APPLY TRANSACTION EFFECT
===================================================== */
const applyTransaction = (holding, type, qty, price) => {
  if (type === "BUY") {
    const totalCost = holding.avgPrice * holding.quantity + price * qty;
    const totalQty = holding.quantity + qty;

    holding.avgPrice = totalQty ? totalCost / totalQty : 0;
    holding.quantity = totalQty;
  }

  if (type === "SELL") {
    if (qty > holding.quantity) {
      throw new Error("Not enough quantity to sell");
    }
    holding.quantity -= qty;
  }
};

/* =====================================================
   HELPER: REVERT TRANSACTION EFFECT
===================================================== */
const revertTransaction = (holding, transaction) => {
  if (transaction.type === "BUY") {
    const prevQty = holding.quantity - transaction.quantity;

    const prevCost =
      holding.avgPrice * holding.quantity -
      transaction.price * transaction.quantity;

    holding.quantity = prevQty;
    holding.avgPrice = prevQty > 0 ? prevCost / prevQty : 0;
  }

  if (transaction.type === "SELL") {
    holding.quantity += transaction.quantity;
  }
};

/* =====================================================
   ADD TRANSACTION
===================================================== */
export const addTransaction = async (req, res) => {
  try {
    const { stockId, type, quantity, price } = req.body;

    if (!stockId || !type || !quantity || !price) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const stock = await Stock.findById(stockId);
    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    let holding = await Holding.findOne({ stockId });

    if (!holding) {
      holding = await Holding.create({
        stockId,
        quantity: 0,
        avgPrice: 0,
      });
    }

    applyTransaction(holding, type, quantity, price);

    await holding.save();

    const transaction = await Transaction.create({
      stockId,
      type,
      quantity,
      price,
    });

    res.status(201).json(transaction);
  } catch (err) {
    console.error("ADD TRANSACTION ERROR:", err);
    res.status(400).json({ message: err.message });
  }
};

/* =====================================================
   EDIT TRANSACTION
===================================================== */
export const editTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, quantity, price } = req.body;

    const transaction = await Transaction.findById(id);
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const holding = await Holding.findOne({ stockId: transaction.stockId });
    if (!holding) {
      return res.status(404).json({ message: "Holding not found" });
    }

    // 1️⃣ Revert old transaction
    revertTransaction(holding, transaction);

    // 2️⃣ Apply new transaction
    applyTransaction(holding, type, quantity, price);

    await holding.save();

    // 3️⃣ Update transaction
    transaction.type = type;
    transaction.quantity = quantity;
    transaction.price = price;
    await transaction.save();

    res.json(transaction);
  } catch (err) {
    console.error("EDIT TRANSACTION ERROR:", err);
    res.status(400).json({ message: err.message });
  }
};

/* =====================================================
   DELETE TRANSACTION
===================================================== */
export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findById(id);
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const holding = await Holding.findOne({ stockId: transaction.stockId });
    if (!holding) {
      return res.status(404).json({ message: "Holding not found" });
    }

    revertTransaction(holding, transaction);
    await holding.save();

    await transaction.deleteOne();

    res.json({ message: "Transaction deleted" });
  } catch (err) {
    console.error("DELETE TRANSACTION ERROR:", err);
    res.status(400).json({ message: err.message });
  }
};

/* =====================================================
   GET ALL TRANSACTIONS
===================================================== */
export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate("stockId", "symbol name sector")
      .sort({ createdAt: -1 });

    const response = transactions.map((t) => ({
      id: t._id,
      stockId: t.stockId._id,
      symbol: t.stockId.symbol,
      name: t.stockId.name,
      sector: t.stockId.sector,
      type: t.type,
      quantity: t.quantity,
      price: t.price,
      createdAt: t.createdAt,
    }));

    res.json(response);
  } catch (err) {
    console.error("GET TRANSACTIONS ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

/* =====================================================
   GET TRANSACTIONS BY STOCK
===================================================== */
export const getTransactionsByStock = async (req, res) => {
  try {
    const { stockId } = req.params;

    const transactions = await Transaction.find({ stockId }).sort({
      createdAt: -1,
    });

    res.json(transactions);
  } catch (err) {
    console.error("GET TRANSACTIONS BY STOCK ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};
