import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import type { ErrorRequestHandler } from "express";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import patients from "./routes/patients.js";
import vitals from "./routes/vitals.js";
import mlRoutes from "./routes/mlRoutes.js";
import devices from "./routes/devices.js";


const requiredEnv = ["JWT_SECRET", "MONGO_URI"];
for (const name of requiredEnv) {
  if (!process.env[name]) {
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
}

const app = express();
const port = process.env.PORT || 5000;
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: clientOrigin,
    credentials: true,
  })
);

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
// Cookie parser
app.use(cookieParser());

// Routers
app.use("/api/auth", authRoutes);
app.use("/api/patients", patients);
app.use("/api/vitals", vitals);
app.use("/api/ml", mlRoutes);
app.use("/api/devices", devices);

// Must be registered after all routes
const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  console.error(err);

  // A response has already started: let Express close the connection
  if (res.headersSent) {
    next(err);
    return;
  }

  // Keep the status of client mistakes (bad JSON, body too large)
  const status =
    typeof err?.status === "number" && err.status >= 400 && err.status < 500
      ? err.status
      : 500;

  res.status(status).json({
    message: status === 500 ? "Something went wrong" : "Bad request",
  });
};

app.use(errorHandler);

const start = async (): Promise<void> => {
  await connectDB();
  app.listen(port, () => console.log(`RPM Server is running on port ${port}`));
};

start().catch((error) => {
  console.error(error);
  process.exit(1);
});