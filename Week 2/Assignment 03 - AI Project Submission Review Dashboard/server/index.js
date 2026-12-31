import "dotenv/config";

import express from "express";
import cors from "cors";

import { connectDB } from "./config/db.js";

import rubrics from "./routes/rubrics.js";
import submissions from "./routes/submissions.js";
import reviews from "./routes/reviews.js";

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5174"
}));

app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.json({
    message: "AI Project Submission Review Dashboard API is running"
  });
});

app.use("/api/rubrics", rubrics);
app.use("/api/submissions", submissions);
app.use("/api", reviews);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      message: "Invalid JSON request body."
    });
  }

  console.error("Server error:", err);

  res.status(500).json({
    message: "Internal server error"
  });
});

try {
  await connectDB();

  const PORT = process.env.PORT || 8002;

  app.listen(PORT, () => {
    console.log("API listening on", PORT);
  });
} catch (err) {
  console.error("Database startup failed:", err);
  process.exit(1);
}
