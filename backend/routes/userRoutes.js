import express from "express";
import { authenticate } from "../middlewares/authMiddlewares.js";
import {
  countUserController,
  deleteUserController,
  getAllUserController,
  getCurrentUserController,
  getUserByIdController,
  loginUserController,
  logoutUserController,
  registerUserController,
  updateCurrentUserController,
  updateUserController,
} from "../controllers/userController.js";

const userRouter = express.Router();

// Public routes
userRouter.post("/register", registerUserController);
userRouter.post("/login", loginUserController);

// Protected routes
userRouter.post("/logout", authenticate, logoutUserController);
userRouter.get("/me", authenticate, getCurrentUserController);
userRouter.put("/me", authenticate, updateCurrentUserController);
userRouter.get("/count", authenticate, countUserController);
userRouter.get("/", authenticate, getAllUserController);
userRouter.get("/:id", authenticate, getUserByIdController);
userRouter.put("/:id", authenticate, updateUserController);
userRouter.delete("/:id", authenticate, deleteUserController);

export default userRouter;
