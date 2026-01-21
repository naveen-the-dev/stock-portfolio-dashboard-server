import { buildPortfolio } from "../services/portfolio.service.js";

export const getPortfolio = async (req, res) => {
  const portfolio = await buildPortfolio();

  const summary = portfolio.reduce(
    (acc, p) => {
      acc.invested += p.invested;
      acc.currentValue += p.currentValue;
      acc.pnl += p.pnl;
      return acc;
    },
    { invested: 0, currentValue: 0, pnl: 0 }
  );

  res.json({
    holdings: portfolio,
    summary: {
      invested: +summary.invested.toFixed(2),
      currentValue: +summary.currentValue.toFixed(2),
      pnl: +summary.pnl.toFixed(2),
      pnlPercent: summary.invested
        ? +((summary.pnl / summary.invested) * 100).toFixed(2)
        : 0,
    },
  });
};
