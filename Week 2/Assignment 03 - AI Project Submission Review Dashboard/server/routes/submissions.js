import express from "express";
import {
  createSubmission,
  getSubmissions
} from "../controllers/submissions.js";

const router = express.Router();

router.post("/", createSubmission);
router.get("/", getSubmissions);

export default router;
