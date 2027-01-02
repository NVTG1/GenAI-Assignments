import mongoose from "mongoose";

const connectDB = async () => {
    try {
        // Prevent queries from waiting indefinitely when MongoDB is unavailable.
        mongoose.set("bufferCommands", false);

        const connection = await mongoose.connect(
            process.env.MONGODB_URI,
            {
                serverSelectionTimeoutMS: 5000
            }
        );

        console.log(
            `MongoDB connected: ${connection.connection.host}`
        );
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
};

export default connectDB;
