import CorporateAction from "../models/CorporateAction.js";

/**
 * GET /corporate-actions
 * List all corporate actions (latest first)
 */
export const listCorporateActions = async (req, res) => {
  const { symbol, actionType, limit = 50 } = req.query;

  const filter = {};

  if (symbol) filter.symbol = symbol;
  if (actionType) filter.actionType = actionType;

  const actions = await CorporateAction.find(filter)
    .sort({ exDate: -1, createdAt: -1 })
    .limit(Number(limit));

  res.json(actions);
};
