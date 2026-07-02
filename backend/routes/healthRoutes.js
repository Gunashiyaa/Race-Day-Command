import { Router } from "express";
import { getHealth, getLive, getReady } from "../controllers/healthController.js";

const router = Router();

// Backward compatible health endpoint
router.get("/health", getHealth);

// Liveness
router.get("/health/live", getLive);

// Readiness (e.g., dependent services)
router.get("/health/ready", getReady);

export default router;

