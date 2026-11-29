import express from "express";
import { authenticate } from "../middlewares/authMiddlewares.js";
import {
  createAccount,
  deleteAccount,
  getAccountById,
  getAccounts,
  getAccountSummary,
  updateAccount,
} from "../controllers/chartOfAccountsController.js";

const accountRouter = express.Router();

accountRouter.get("/", authenticate, getAccounts);
accountRouter.get("/summary", authenticate, getAccountSummary);
accountRouter.get("/:id", authenticate, getAccountById);
accountRouter.post("/", authenticate, createAccount);
accountRouter.put("/:id", authenticate, updateAccount);
accountRouter.delete("/:id", authenticate, deleteAccount);

export default accountRouter;
