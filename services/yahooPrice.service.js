import YahooFinance from "yahoo-finance2";

const yahooFinance = new YahooFinance();

/**
 * Fetch current prices from Yahoo Finance
 * @param {string[]} symbols
 */
export async function fetchYahooPrices(symbols = []) {
  const results = {};

  for (const symbol of symbols) {
    try {
      const q = await yahooFinance.quote(`${symbol}.NS`);

      if (q?.regularMarketPrice != null) {
        results[symbol] = {
          price: q.regularMarketPrice,
          time: new Date(q.regularMarketTime * 1000),
        };
      }
    } catch (err) {
      console.error("❌ Yahoo error:", symbol, err.message);
    }
  }

  return results;
}
