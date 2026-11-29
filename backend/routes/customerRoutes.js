import express from "express";
import { authenticate } from "../middlewares/authMiddlewares.js";
import {
  createCustomer,
  deleteCustomer,
  getCustomerById,
  getCustomers,
  updateCustomer,
} from "../controllers/customersController.js";

const cusomerRouter = express.Router();

cusomerRouter.get("/", authenticate, getCustomers);
cusomerRouter.get("/:id", authenticate, getCustomerById);
cusomerRouter.post("/", authenticate, createCustomer);
cusomerRouter.put("/:id", authenticate, updateCustomer);
cusomerRouter.delete("/:id", authenticate, deleteCustomer);

export default cusomerRouter;
