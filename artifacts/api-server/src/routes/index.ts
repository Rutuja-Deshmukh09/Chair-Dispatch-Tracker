import { Router, type IRouter } from "express";
import healthRouter from "./health";
import demosRouter from "./demos";

const router: IRouter = Router();

router.use(healthRouter);
router.use(demosRouter);

export default router;
