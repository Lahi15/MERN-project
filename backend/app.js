import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";
import { dbConnection } from "./database/connection.js";
import userRouter from "./routes/userRouter.js";
import skillRouter from "./routes/skillRouter.js";
import projectRouter from "./routes/projectRouter.js";
import messageRouter from "./routes/messageRouter.js";
import timelineRouter from "./routes/timelineRouter.js";
import softwareApplicationRouter from "./routes/softwareApplicationRouter.js";
import { errorMiddleware } from "./middlewares/error.js";

// Debug log to confirm env is loaded
console.log("MONGO_URI in app.js:", process.env.MONGO_URI);

const app = express();

// basic middlewares (adjust if your project already has them)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload({ useTempFiles: true, tempFileDir: "/tmp/" }));
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:5175"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 200,
}));
app.use(cookieParser());

// Register all routes
app.use("/api/v1/user", userRouter);
app.use("/api/v1/skill", skillRouter);
app.use("/api/v1/project", projectRouter);
app.use("/api/v1/message", messageRouter);
app.use("/api/v1/timeline", timelineRouter);
app.use("/api/v1/softwareapplication", softwareApplicationRouter);

// Health check endpoint
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({ success: true, message: "Backend is running" });
});

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: `Route ${req.originalUrl} not found` 
  });
});

// Error handling middleware (must be last)
app.use(errorMiddleware);

// connect to database
dbConnection();

export default app;
