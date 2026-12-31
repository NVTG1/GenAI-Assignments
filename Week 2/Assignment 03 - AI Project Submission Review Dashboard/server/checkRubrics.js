import "dotenv/config";
import mongoose from "mongoose";
import Rubric from "./models/Rubric.js";

try {
  await mongoose.connect(process.env.MONGO_URI);

  console.log("Database:", mongoose.connection.name);

  const rubrics = await Rubric.find().select("_id title");

  console.log("Saved rubrics:");
  console.log(rubrics);

} catch (error) {
  console.error(error);
} finally {
  await mongoose.disconnect();
}
