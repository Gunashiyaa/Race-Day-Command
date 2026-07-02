import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import connectDB from "./config/db.js";
import healthRoutes from "./routes/healthRoutes.js";
import * as errorMiddleware from "./middleware/errorMiddleware.js";

dotenv.config();

await connectDB();

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic liveness route (kept for backward compatibility)
app.get("/", (req, res) => {
    res.send("🚀 Race Day Command Backend Running");
});

// API routes
app.use("/api", healthRoutes);

// Centralized error handling
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
