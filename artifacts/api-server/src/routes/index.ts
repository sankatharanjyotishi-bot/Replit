import { Router, type IRouter } from "express";
import healthRouter from "./health";
import openaiRouter from "./openai/index";
import horoscopeRouter from "./horoscope/index";
import authRouter from "./auth/index";
import profileRouter from "./profile/index";
import webhooksRouter from "./webhooks/index";
import referralRouter from "./referral/index";
import notificationsRouter from "./notifications/index";
import paymentsRouter from "./payments/index";
import socialRouter from "./social/index";
import hastrekhaRouter from "./hastrekha/index";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/openai", openaiRouter);
router.use("/horoscope", horoscopeRouter);
router.use("/auth", authRouter);
router.use("/profile", profileRouter);
router.use("/webhooks", webhooksRouter);
router.use("/referral", referralRouter);
router.use("/notifications", notificationsRouter);
router.use("/payments", paymentsRouter);
router.use("/social", socialRouter);
router.use("/hastrekha", hastrekhaRouter);

export default router;
