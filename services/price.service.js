import MarketPrice from "../models/MarketPrice.js";
import { fetchYahooPrices } from "./yahooPrice.service.js";
import { PRICE_TTL_MS } from "../config/constants.js";

/**
 * Get current price with 6h TTL
 */
export async function getCurrentPrice(symbol) {
  const now = Date.now();

  const cached = await MarketPrice.findOne({ symbol });

  // ✅ Use cached price if fresh
  if (cached && now - cached.updatedAt.getTime() < PRICE_TTL_MS) {
    return cached.price;
  }

  // 🔄 Fetch fresh price from Yahoo
  const data = await fetchYahooPrices([symbol]);
  const latest = data[symbol];

  // ⚠️ If Yahoo failed, fallback to cached
  if (!latest) {
    if (cached) return cached.price;
    throw new Error(`Price unavailable for ${symbol}`);
  }

  // 💾 Upsert cache
  await MarketPrice.updateOne(
    { symbol },
    {
      $set: {
        price: latest.price,
        updatedAt: latest.time || new Date(),
      },
    },
    { upsert: true }
  );

  return latest.price;
}
