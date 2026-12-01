import { Router } from "express";
import { getMe, signIn, signUp } from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth.middleware";

const router = Router();

router.post("/signup", signUp);
router.post("/signin", signIn);
router.get("/me", requireAuth, getMe);

export default router;
