import React, { useEffect, useState } from "react";
import { api } from "./services/api.js";

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [submissions, setSubmissions] = useState([]);
  const [selectedId, setSelectedId] = useState("");

  const [reviews, setReviews] = useState([]);
  const [draft, setDraft] = useState("");
  const [finalFeedback, setFinalFeedback] = useState("");
  const [activeReviewId, setActiveReviewId] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selectedSubmission = submissions.find(
    (item) => item._id === selectedId
  );

  const latestReview = reviews[0];

  async function loadSubmissions() {
    const data = await api("/submissions");
    const list = Array.isArray(data)
      ? data
      : data.submissions || [];

    setSubmissions(list);

    setSelectedId((current) => {
      if (current && list.some((item) => item._id === current)) {
        return current;
      }
      return list[0]?._id || "";
    });
  }

  async function loadReviews(submissionId = selectedId) {
    if (!submissionId) return;

    const data = await api(`/submissions/${submissionId}/reviews`);
    const list = Array.isArray(data)
      ? data
      : data.reviews || [];

    setReviews(list);
  }

  useEffect(() => {
    loadSubmissions().catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    setReviews([]);
    setDraft("");
    setFinalFeedback("");
    setActiveReviewId("");

    if (selectedId) {
      loadReviews(selectedId).catch((err) => setError(err.message));
    }
  }, [selectedId]);

  async function performAction(action) {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function generateReview() {
    if (!selectedId) {
      setError("Please select a submission first.");
      return;
    }

    await performAction(async () => {
      const data = await api(
        `/submissions/${selectedId}/reviews`,
        "POST",
        {}
      );

      const review = data.review || data;
      const text = review.draftFeedback || "";

      setActiveReviewId(review._id);
      setDraft(text);
      setFinalFeedback(text);

      await loadReviews(selectedId);
      setNotice("AI draft review generated and saved.");
      setPage("Review");
    });
  }

  async function approveReview() {
    if (!activeReviewId) {
      setError("Generate or select a draft review first.");
      return;
    }

    if (!finalFeedback.trim()) {
      setError("Final feedback cannot be empty.");
      return;
    }

    await performAction(async () => {
      await api(
        `/reviews/${activeReviewId}/approve`,
        "PATCH",
        { finalFeedback: finalFeedback.trim() }
      );

      await loadReviews(selectedId);
      setNotice("Review approved successfully.");
    });
  }

  function openReview(review) {
    setActiveReviewId(review._id);
    setDraft(review.draftFeedback || "");
    setFinalFeedback(
      review.status === "approved"
        ? review.finalFeedback
        : review.draftFeedback
    );
    setPage("Review");
  }

  function navigate(destination) {
    setPage(destination);
    setError("");
    setNotice("");

    if (destination === "Submissions") {
      performAction(loadSubmissions);
    }

    if (destination === "History" && selectedId) {
      performAction(() => loadReviews(selectedId));
    }
  }

  const approvedCount = submissions.filter(
    (item) => item.status === "reviewed"
  ).length;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">AI</div>
          <div>
            <h2>ReviewDesk</h2>
            <span>PROJECT REVIEW WORKSPACE</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="navigation">
          {[
            { name: "Dashboard", icon: "◫" },
            { name: "Submissions", icon: "▤" },
            { name: "Review", icon: "✦" },
            { name: "History", icon: "◷" }
          ].map((item) => (
            <button
              key={item.name}
              className={
                page === item.name ? "nav-item active" : "nav-item"
              }
              onClick={() => navigate(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="online-dot"></div>
          <div>
            <strong>AI Review Engine</strong>
            <small>Gemini integration</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="eyebrow">INSTRUCTOR WORKSPACE</span>
            <h1>{page}</h1>
          </div>

          <span className="status-pill">
            <span className="online-dot"></span>
            Workspace active
          </span>
        </header>

        {error && (
          <div className="alert error-alert">
            <span>{error}</span>
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {notice && (
          <div className="alert success-alert">
            <span>{notice}</span>
            <button onClick={() => setNotice("")}>×</button>
          </div>
        )}

        {loading && (
          <div className="loading-bar">
            Processing your request...
          </div>
        )}

        {page === "Dashboard" && (
          <section>
            <div className="welcome-banner">
              <div>
                <span className="eyebrow light">
                  AI-ASSISTED EVALUATION
                </span>
                <h2>Review projects with clarity.</h2>
                <p>
                  Generate rubric-based feedback, inspect the evidence,
                  edit the draft, and approve the final review yourself.
                </p>
                <button
                  className="primary-button"
                  onClick={() => navigate("Submissions")}
                >
                  Explore submissions →
                </button>
              </div>
              <div className="banner-symbol">✦</div>
            </div>

            <div className="section-heading">
              <div>
                <h2>Review overview</h2>
                <p>Monitor project submissions and instructor approvals.</p>
              </div>
              <button
                className="secondary-button"
                onClick={() => performAction(loadSubmissions)}
                disabled={loading}
              >
                ↻ Refresh
              </button>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <span>TOTAL SUBMISSIONS</span>
                <strong>{submissions.length}</strong>
                <small>Projects received</small>
              </div>

              <div className="stat-card">
                <span>REVIEWED SUBMISSIONS</span>
                <strong>{approvedCount}</strong>
                <small>Marked as reviewed</small>
              </div>

              <div className="stat-card">
                <span>AWAITING REVIEW</span>
                <strong>{submissions.length - approvedCount}</strong>
                <small>Not yet marked reviewed</small>
              </div>
            </div>

            <div className="action-grid">
              <button
                className="action-card"
                onClick={() => navigate("Submissions")}
              >
                <span className="action-icon">▤</span>
                <h3>Browse submissions</h3>
                <p>Select a project and inspect its submitted information.</p>
                <span className="action-link">View submissions →</span>
              </button>

              <button
                className="action-card"
                onClick={() => navigate("Review")}
              >
                <span className="action-icon">✦</span>
                <h3>Review a project</h3>
                <p>Generate an AI draft and edit the feedback.</p>
                <span className="action-link">Open review workspace →</span>
              </button>

              <button
                className="action-card"
                onClick={() => navigate("History")}
              >
                <span className="action-icon">◷</span>
                <h3>Review history</h3>
                <p>Inspect saved drafts and approved feedback.</p>
                <span className="action-link">View history →</span>
              </button>
            </div>
          </section>
        )}

        {page === "Submissions" && (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <h2>Project submissions</h2>
                <p>Select a submission to inspect its details.</p>
              </div>
              <button
                className="secondary-button"
                onClick={() => performAction(loadSubmissions)}
                disabled={loading}
              >
                ↻ Refresh
              </button>
            </div>

            <div className="two-column">
              <div className="panel">
                <h3>Received projects</h3>

                {submissions.length === 0 ? (
                  <p className="empty-state">
                    No submissions found. Create one using the backend API.
                  </p>
                ) : (
                  <div className="profile-list">
                    {submissions.map((submission) => (
                      <button
                        key={submission._id}
                        className={
                          selectedId === submission._id
                            ? "profile-item selected"
                            : "profile-item"
                        }
                        onClick={() => setSelectedId(submission._id)}
                      >
                        <div className="profile-avatar">
                          {submission.projectName?.charAt(0).toUpperCase()}
                        </div>

                        <div className="profile-details">
                          <strong>{submission.projectName}</strong>
                          <small>
                            {submission.status || "pending"}
                          </small>
                          <small>
                            {new Date(submission.createdAt).toLocaleDateString()}
                          </small>
                        </div>

                        <span className="selection-mark">
                          {selectedId === submission._id ? "✓" : "○"}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="panel">
                <h3>Submission details</h3>

                {!selectedSubmission ? (
                  <p className="empty-state">
                    Select a project to view its details.
                  </p>
                ) : (
                  <>
                    <div className="profile-summary">
                      <strong>{selectedSubmission.projectName}</strong>
                      <span>{selectedSubmission.status || "pending"}</span>
                      <p>
                        Submission ID: {selectedSubmission._id}
                      </p>
                    </div>

                    <label>Project summary</label>
                    <div className="answer-box">
                      <p>{selectedSubmission.summary}</p>
                    </div>

                    <label>Submitted code excerpt</label>
                    <pre className="code-preview">
                      {selectedSubmission.codeExcerpt?.trim()
                        ? selectedSubmission.codeExcerpt
                        : "No code excerpt was submitted."}
                    </pre>

                    <button
                      className="primary-button full-button"
                      onClick={() => navigate("Review")}
                    >
                      Open review workspace →
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        {page === "Review" && (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <h2>AI review workspace</h2>
                <p>Generate a draft, edit it, and explicitly approve it.</p>
              </div>
            </div>

            <div className="panel">
              <h3>Select a project</h3>

              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                <option value="">Choose a submission</option>
                {submissions.map((submission) => (
                  <option key={submission._id} value={submission._id}>
                    {submission.projectName}
                  </option>
                ))}
              </select>

              {selectedSubmission && (
                <div className="profile-summary">
                  <strong>{selectedSubmission.projectName}</strong>
                  <span>{selectedSubmission.status || "pending"}</span>
                  <p>{selectedSubmission.summary}</p>
                </div>
              )}

              <button
                className="primary-button"
                onClick={generateReview}
                disabled={loading || !selectedId}
              >
                ✦ Generate new AI draft
              </button>
            </div>

            {activeReviewId && (
              <div className="panel feedback-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">REVIEW EDITOR</span>
                    <h3>Edit instructor feedback</h3>
                  </div>
                  <span className="ai-tag">
                    {reviews.find((r) => r._id === activeReviewId)?.status
                      || "draft"}
                  </span>
                </div>

                <label>AI-generated draft (original)</label>
                <pre>{draft}</pre>

                <label>Final feedback</label>
                <textarea
                  value={finalFeedback}
                  onChange={(e) => setFinalFeedback(e.target.value)}
                  rows={14}
                  disabled={
                    reviews.find((r) => r._id === activeReviewId)?.status
                    === "approved"
                  }
                />

                {reviews.find((r) => r._id === activeReviewId)?.status
                  === "approved" ? (
                  <div className="alert success-alert">
                    This review has already been approved and is read-only.
                  </div>
                ) : (
                  <button
                    className="primary-button"
                    onClick={approveReview}
                    disabled={loading || !finalFeedback.trim()}
                  >
                    ✓ Approve final feedback
                  </button>
                )}
              </div>
            )}

            {!activeReviewId && (
              <div className="empty-history">
                <span>✦</span>
                <h3>No draft selected</h3>
                <p>
                  Select a project and generate an AI draft to begin reviewing.
                </p>
              </div>
            )}
          </section>
        )}

        {page === "History" && (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <h2>Review history</h2>
                <p>Inspect previous AI drafts and instructor decisions.</p>
              </div>
              <button
                className="secondary-button"
                onClick={() => performAction(() => loadReviews(selectedId))}
                disabled={loading || !selectedId}
              >
                ↻ Refresh
              </button>
            </div>

            <div className="panel">
              <label>Choose submission</label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                <option value="">Select a submission</option>
                {submissions.map((submission) => (
                  <option key={submission._id} value={submission._id}>
                    {submission.projectName}
                  </option>
                ))}
              </select>
            </div>

            {reviews.length === 0 ? (
              <div className="empty-history">
                <span>◷</span>
                <h3>No reviews displayed</h3>
                <p>Select a submission with saved reviews to see its history.</p>
              </div>
            ) : (
              <div className="history-list">
                {reviews.map((review) => (
                  <article className="panel history-card" key={review._id}>
                    <div className="panel-heading">
                      <div>
                        <span className="history-date">
                          {new Date(review.createdAt).toLocaleString()}
                        </span>
                        <h3>Project review</h3>
                      </div>
                      <span className="count-tag">{review.status}</span>
                    </div>

                    <div className="feedback-box">
                      <strong>AI-generated draft</strong>
                      <pre>{review.draftFeedback}</pre>
                    </div>

                    {review.status === "approved" && (
                      <div className="feedback-box">
                        <strong>Approved final feedback</strong>
                        <pre>{review.finalFeedback}</pre>
                      </div>
                    )}

                    <button
                      className="secondary-button history-button"
                      onClick={() => openReview(review)}
                    >
                      Open this review →
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
