import express from "express";
import { authenticate } from "../middlewares/authMiddlewares.js";
import {
  demoLoginController,
  getCurrentUserController,
  loginUserController,
  logoutUserController,
  registerUserController,
  updateCurrentUserController,
} from "../controllers/userController.js";

const userRouter = express.Router();

// Public routes
userRouter.post("/register", registerUserController);
userRouter.post("/login", loginUserController);
userRouter.post("/demo", demoLoginController);

// Protected routes
userRouter.post("/logout", authenticate, logoutUserController);
userRouter.get("/me", authenticate, getCurrentUserController);
userRouter.put("/me", authenticate, updateCurrentUserController);
// Each company only ever sees and edits its own account (via /me): there are
// deliberately no list / by-id / delete routes for other users.

export default userRouter;
