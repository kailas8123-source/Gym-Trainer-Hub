import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import notificationsRouter from "./notifications.js";
import trainersRouter from "./trainers.js";
import videosRouter from "./videos.js";
import subscriptionsRouter from "./subscriptions.js";
import clientsRouter from "./clients.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(notificationsRouter);
router.use(trainersRouter);
router.use(videosRouter);
router.use(subscriptionsRouter);
router.use(clientsRouter);

export default router;
