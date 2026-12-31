import "dotenv/config";

import express from "express";
import cors from "cors";

import { connectDB } from "./config/db.js";

import profiles from "./routes/profiles.js";
import practice from "./routes/practice.js";

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
}));

app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.json({
    message: "AI Interview Preparation Workspace API is running"
  });
});

app.use("/api/profiles", profiles);
app.use("/api/practice", practice);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

app.use((err, req, res, next) => {
  console.error("Server error:", err);

  res.status(500).json({
    message: "Internal server error"
  });
});

try {
  await connectDB();

  const PORT = process.env.PORT || 8001;

  app.listen(PORT, () => {
    console.log("API listening on", PORT);
  });

} catch (err) {
  console.error("Database startup failed:", err);
  process.exit(1);
}