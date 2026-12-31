import Rubric from "../models/Rubric.js";

export async function createRubric(req, res) {
  try {
    const { title, assignmentInstructions, criteria } = req.body;

    if (
      typeof title !== "string" ||
      typeof assignmentInstructions !== "string" ||
      !Array.isArray(criteria) ||
      !title.trim() ||
      !assignmentInstructions.trim() ||
      criteria.length === 0
    ) {
      return res.status(400).json({
        message: "Title, assignment instructions and at least one criterion are required."
      });
    }

    const validCriteria = criteria.every(
      (item) =>
        item &&
        typeof item.name === "string" &&
        item.name.trim() &&
        typeof item.description === "string" &&
        item.description.trim()
    );

    if (!validCriteria) {
      return res.status(400).json({
        message: "Every criterion must have a name and description."
      });
    }

    const rubric = await Rubric.create({
      title: title.trim(),
      assignmentInstructions: assignmentInstructions.trim(),
      criteria: criteria.map((item) => ({
        name: item.name.trim(),
        description: item.description.trim()
      }))
    });

    return res.status(201).json({
      message: "Rubric created successfully.",
      rubric
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    console.error("Create rubric error:", error);
    return res.status(500).json({ message: "Could not create rubric." });
  }
}
