import { healthService } from "../services/healthService.js";

export const getHealth = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Race Day Command API is running"
    });
  } catch (err) {
    return next(err);
  }
};

export const getLive = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      status: "live",
      message: "Server is alive"
    });
  } catch (err) {
    return next(err);
  }
};

export const getReady = async (req, res, next) => {
  try {
    const readiness = await healthService.getReadiness();

    return res.status(readiness.ready ? 200 : 503).json({
      success: readiness.ready,
      status: readiness.ready ? "ready" : "not_ready",
      services: readiness.services
    });
  } catch (err) {
    return next(err);
  }
};

