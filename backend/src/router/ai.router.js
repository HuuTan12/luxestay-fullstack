import express from "express";
import { aiLimiter } from "../common/middleware/rate-limit.middleware.js";
import { aiController } from "../controller/ai.controller.js";

const aiRouter = express.Router();

aiRouter.post("/concierge", aiLimiter, aiController.concierge);
aiRouter.post("/summarize-reviews", aiLimiter, aiController.summarizeReviews);

export default aiRouter;