import express from "express";
import { authenticate } from "../middlewares/authMiddlewares.js";
import {
  getAccountsReceivableAging,
  getBalanceSheet,
  getProfitLoss,
  getSalesByCustomer,
  getTrialBalance,
} from "../controllers/reportsController.js";

const reportRouter = express.Router();

reportRouter.get("/profit-loss", authenticate, getProfitLoss);
reportRouter.get("/balance-sheet", authenticate, getBalanceSheet);
reportRouter.get(
  "/accounts-receivable-aging",
  authenticate,
  getAccountsReceivableAging
);
reportRouter.get("/sales-by-customer", authenticate, getSalesByCustomer);
reportRouter.get("/trial-balance", authenticate, getTrialBalance);

export default reportRouter;
