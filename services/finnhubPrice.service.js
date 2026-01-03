// import axios from "axios";

// const FINNHUB_URL = "https://finnhub.io/api/v1/quote";

// export const fetchFinnhubPrices = async (symbols = []) => {
//   const results = {};
//   console.log('symbols',symbols);
//   console.log('process.env.FINNHUB_API_KEY',process.env.FINNHUB_API_KEY);
  
//   for (const symbol of symbols) {
//     try {
//       const { data } = await axios.get(FINNHUB_URL, {
//         params: {
//           symbol,
//           token: process.env.FINNHUB_API_KEY,
//         },
//         timeout: 8000,
//       });
//       console.log(data);
      
//       // c = current price
//       if (data?.c) {
//         results[symbol] = {
//           price: data.c,
//           time: new Date(),
//         };
//       }
//     } catch (err) {
//       console.error(`Finnhub error for ${symbol}`, err.message);
//     }
//   }

//   return results;
// };

import YahooFinance from "yahoo-finance2";
const yahooFinance = new YahooFinance();

export const fetchFinnhubPrices = async (symbols = []) => {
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
      console.error("Yahoo error", symbol, err.message);
    }
  }

  return results;
};