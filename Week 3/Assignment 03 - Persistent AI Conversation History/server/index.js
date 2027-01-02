import "dotenv/config";
import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";
import tutorRoutes from "./routes/tutorRoutes.js";

const app = express();

app.use(cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Persistent AI Conversation History API is running."
    });
});

app.use("/api/tutor", tutorRoutes);

const PORT = process.env.PORT || 8005;

// Connect to MongoDB before starting the server.
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
