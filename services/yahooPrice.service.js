import axios from "axios";

/**
 * Fetch prices from Yahoo Finance
 * @param {string[]} symbols  → ["TCS.NS","INFY.NS"]
 */
export const fetchYahooPrices = async (symbols = []) => {
  if (!symbols.length) return {};

  const url = "https://query1.finance.yahoo.com/v7/finance/quote";

  const { data } = await axios.get(url, {
    params: { symbols: symbols.join(",") },
    headers: {
      "User-Agent": "Mozilla/5.0", // VERY IMPORTANT
    },
    timeout: 10000,
  });

  const result = {};

  for (const quote of data.quoteResponse.result || []) {
    result[quote.symbol] = {
      price: quote.regularMarketPrice,
      time: new Date(quote.regularMarketTime * 1000),
    };
  }

  return result;
};
