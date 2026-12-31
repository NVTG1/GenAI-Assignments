import "dotenv/config";
import mongoose from "mongoose";
import Review from "./models/Review.js";

try {
  await mongoose.connect(process.env.MONGO_URI);

  console.log("Database:", mongoose.connection.name);

  const reviews = await Review.find().select(
    "_id submissionId status createdAt"
  );

  console.log("Saved reviews:");
  console.log(reviews);
} catch (error) {
  console.error(error);
} finally {
  await mongoose.disconnect();
}
