import React, { useState } from "react";
import { api } from "../services/api.js";

export default function Plans({ goals, plans, run }) {
  // Existing manual-plan form state
  const [goalId, setGoal] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [tasks, setTasks] = useState("");
  const [editing, setEditing] = useState(null);

  // AI preview state
  const [previewGoalId, setPreviewGoalId] = useState("");
  const [preview, setPreview] = useState(null);
  const [previewText, setPreviewText] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [confirming, setConfirming] = useState(false);

  function reset() {
    setEditing(null);
    setGoal("");
    setTitle("");
    setNotes("");
    setTasks("");
  }

  function clearPreview() {
    setPreview(null);
    setPreviewText("");
    setPreviewError("");
  }

  async function generatePreview() {
    if (!previewGoalId || previewLoading) return;

    setPreviewLoading(true);
    setPreviewError("");
    clearPreview();

    try {
      const result = await api("/plans/preview", "POST", {
        goalId: previewGoalId,
      });

      setPreview(result);
      setPreviewText(result.generatedPlan);
    } catch (error) {
      setPreviewError(error.message);
    } finally {
      setPreviewLoading(false);
    }
  }

  async function confirmPreview() {
    if (!preview || confirming) return;

    if (!previewText.trim()) {
      setPreviewError("The study plan cannot be empty.");
      return;
    }

    if (previewText.length > 50000) {
      setPreviewError("The study plan cannot exceed 50,000 characters.");
      return;
    }

    setConfirming(true);
    setPreviewError("");

    try {
      const saved = await run("/plans/confirm", "POST", {
        goalId: preview.goalId,
        goalVersion: preview.goalVersion,
        generatedPlan: previewText,
      });

      if (saved) {
        clearPreview();
        setPreviewGoalId("");
      }
    } catch (error) {
      setPreviewError(error.message);
    } finally {
      setConfirming(false);
    }
  }

  async function submit(e) {
    e.preventDefault();

    const lines = tasks
      .split("\n")
      .map((task) => task.trim())
      .filter(Boolean);

    const prior = plans.find((plan) => plan._id === editing);

    const body = {
      title,
      generatedPlan: notes,
      tasks: lines.map((taskTitle) => {
        const old = prior?.tasks.find((task) => task.title === taskTitle);
        return old || { title: taskTitle };
      }),
    };

    if (!editing) body.goalId = goalId;

    if (
      await run(
        editing ? "/plans/" + editing : "/plans",
        editing ? "PATCH" : "POST",
        body,
      )
    ) {
      reset();
    }
  }

  return (
    <>
      <h1>Study plans</h1>

      {/* AI study-plan preview and confirmation */}
      <section className="panel ai-panel">
        <span className="tag">AI STUDY PLANNER</span>
        <h2>Generate a personalized study plan</h2>
        <p>
          Select one of your study goals. The AI will prepare a day-wise draft
          based on its topics, deadline, proficiency, and available study time.
          You can review and edit the draft before saving it.
        </p>

        <label>
          Select a study goal
          <select
            value={previewGoalId}
            onChange={(e) => {
              setPreviewGoalId(e.target.value);
              clearPreview();
            }}
          >
            <option value="">Choose a goal</option>
            {goals.map((goal) => (
              <option key={goal._id} value={goal._id}>
                {goal.subject} — {goal.proficiency}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          disabled={!previewGoalId || previewLoading}
          onClick={generatePreview}
        >
          {previewLoading
            ? "Generating preview..."
            : preview
              ? "Regenerate preview"
              : "✨ Generate study plan"}
        </button>

        {previewError && (
          <div className="preview-error" role="alert">
            {previewError}
          </div>
        )}

        {previewLoading && (
          <p role="status">The AI is preparing your study plan. Please wait...</p>
        )}

        {preview && (
          <div className="preview-result">
            <h3>Your study-plan preview</h3>

            <div className="preview-stats">
              <div>
                <strong>{preview.days}</strong>
                <span>Study days</span>
              </div>
              <div>
                <strong>{preview.availableHours}</strong>
                <span>Total available hours</span>
              </div>
              <div>
                <strong>{previewText.length.toLocaleString()}</strong>
                <span>Characters</span>
              </div>
            </div>

            <p className="preview-help">
              Review the generated plan below. You can edit it before saving.
              Generating or regenerating a preview does not save a plan.
            </p>

            <label>
              Editable study plan
              <textarea
                className="generated-plan-editor"
                value={previewText}
                maxLength={50000}
                onChange={(e) => setPreviewText(e.target.value)}
                rows={18}
              />
            </label>

            <div className="character-count">
              {previewText.length.toLocaleString()} / 50,000 characters
            </div>

            <div className="actions">
              <button
                type="button"
                disabled={
                  confirming ||
                  !previewText.trim() ||
                  previewText.length > 50000
                }
                onClick={confirmPreview}
              >
                {confirming ? "Saving plan..." : "Confirm and save plan"}
              </button>

              <button
                type="button"
                className="secondary"
                disabled={confirming || previewLoading}
                onClick={generatePreview}
              >
                Regenerate
              </button>

              <button
                type="button"
                className="secondary"
                disabled={confirming}
                onClick={clearPreview}
              >
                Discard preview
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Existing manual-plan functionality */}
      <section className="panel">
        <h2>{editing ? "Edit plan" : "Create a manual plan"}</h2>

        <form onSubmit={submit}>
          <label>
            Study goal
            <select
              required
              disabled={!!editing}
              value={goalId}
              onChange={(e) => setGoal(e.target.value)}
            >
              <option value="">Select a goal</option>
              {goals.map((goal) => (
                <option key={goal._id} value={goal._id}>
                  {goal.subject}
                </option>
              ))}
            </select>
          </label>

          <label>
            Plan title
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <label>
            Study notes
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>

          <label>
            Tasks (one per line)
            <textarea
              value={tasks}
              onChange={(e) => setTasks(e.target.value)}
            />
          </label>

          <div className="actions">
            <button type="submit">
              {editing ? "Save changes" : "Save manual plan"}
            </button>

            {editing && (
              <button
                type="button"
                className="secondary"
                onClick={reset}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Saved plans */}
      <div className="cards">
        {plans.map((plan) => {
          const total = plan.tasks.length;
          const done = plan.tasks.filter((task) => task.completed).length;

          return (
            <article key={plan._id}>
              <span className="tag">
                {plan.goalId?.subject || "Study plan"}
              </span>

              {plan.source === "ai" && (
                <span className="source-label">AI-generated</span>
              )}

              <h2>{plan.title}</h2>
              <p className="notes">{plan.generatedPlan}</p>

              <progress max={total || 1} value={done} />
              <small>
                {done} / {total} tasks completed
              </small>

              {plan.tasks.map((task) => (
                <label className="task" key={task._id}>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() =>
                      run("/plans/" + plan._id, "PATCH", {
                        tasks: plan.tasks.map((item) =>
                          item._id === task._id
                            ? { ...item, completed: !item.completed }
                            : item,
                        ),
                      })
                    }
                  />
                  <span>{task.title}</span>
                </label>
              ))}

              <div className="actions">
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    setEditing(plan._id);
                    setGoal(plan.goalId?._id || "");
                    setTitle(plan.title);
                    setNotes(plan.generatedPlan);
                    setTasks(
                      plan.tasks.map((task) => task.title).join("\n"),
                    );
                  }}
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="danger"
                  onClick={() => {
                    if (confirm("Delete this plan?")) {
                      run("/plans/" + plan._id, "DELETE");
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {!plans.length && <p>No saved plans yet.</p>}
    </>
  );
}
