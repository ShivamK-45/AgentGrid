import {Router} from "express";
import {login, logout, me, signup} from "../controllers/authController.js";
import {requireAuth} from "../middleware/auth.js";

const authRouter = Router();

authRouter.post("/signup", signup);
authRouter.post("/login", login);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, me);

export default authRouter;