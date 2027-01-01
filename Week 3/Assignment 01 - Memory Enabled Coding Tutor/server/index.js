import "dotenv/config";
import express from "express";
import cors from "cors";

import tutorRoutes from "./routes/tutorRoutes.js";

const app = express();

app.use(cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5175"
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Memory-Enabled Coding Tutor API is running."
    });
});

app.use("/api/tutor", tutorRoutes);

const PORT = process.env.PORT || 8003;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
