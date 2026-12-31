import { Router } from "express";

import {
  createProfile,
  getProfiles
} from "../controllers/profiles.js";

import {
  getProfileReviews
} from "../controllers/reviews.js";

const router = Router();

// Profile APIs
router.post("/", createProfile);
router.get("/", getProfiles);

// Review history API
router.get("/:id/reviews", getProfileReviews);

export default router;
