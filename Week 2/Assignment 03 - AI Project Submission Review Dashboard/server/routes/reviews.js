import express from "express";

import {
  createReview,
  getSubmissionReviews,
  approveReview
} from "../controllers/reviews.js";

const router = express.Router();

router.post("/submissions/:id/reviews", createReview);
router.get("/submissions/:id/reviews", getSubmissionReviews);
router.patch("/reviews/:id/approve", approveReview);

export default router;
