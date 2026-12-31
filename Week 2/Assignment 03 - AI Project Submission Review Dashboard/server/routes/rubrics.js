import express from "express";
import { createRubric } from "../controllers/rubrics.js";

const router = express.Router();

router.post("/", createRubric);

export default router;
