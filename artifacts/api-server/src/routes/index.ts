import { Router, type IRouter } from "express";
import healthRouter from "./health";
import openaiRouter from "./openai/index";
import horoscopeRouter from "./horoscope/index";
import authRouter from "./auth/index";
import profileRouter from "./profile/index";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/openai", openaiRouter);
router.use("/horoscope", horoscopeRouter);
router.use("/auth", authRouter);
router.use("/profile", profileRouter);

export default router;
