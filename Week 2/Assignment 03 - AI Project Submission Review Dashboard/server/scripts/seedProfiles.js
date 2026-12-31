
import dotenv from "dotenv";
import {connectDB} from "../config/db.js";
import InterviewProfile from "../models/InterviewProfile.js";

dotenv.config();

const profiles = [
  {
    role: "Frontend Developer",
    experienceLevel: "Beginner",
    topics: [
      "JavaScript",
      "React",
      "HTML",
      "CSS",
      "Browser APIs"
    ]
  },
  {
    role: "Frontend Developer",
    experienceLevel: "Advanced",
    topics: [
      "JavaScript",
      "React",
      "Browser APIs",
      "Performance Optimization",
      "Frontend Architecture"
    ]
  }
];

async function seedProfiles() {
  try {
    await connectDB();

    for (const profileData of profiles) {
      const existingProfile = await InterviewProfile.findOne({
        role: profileData.role,
        experienceLevel: profileData.experienceLevel
      });

      if (existingProfile) {
        existingProfile.topics = profileData.topics;
        await existingProfile.save();

        console.log(
          `Updated: ${profileData.role} - ${profileData.experienceLevel}`
        );
      } else {
        await InterviewProfile.create(profileData);

        console.log(
          `Created: ${profileData.role} - ${profileData.experienceLevel}`
        );
      }
    }

    console.log("Profile seeding completed.");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
}

seedProfiles();
