import React, { useEffect, useState } from "react";
import { api } from "./services/api.js";

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [profiles, setProfiles] = useState([]);
  const [selectedProfile, setSelectedProfile] = useState("");

  const [role, setRole] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [topics, setTopics] = useState("");

  const [questionCount, setQuestionCount] = useState(5);
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const [feedback, setFeedback] = useState("");
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const currentProfile = profiles.find(
    (profile) => profile._id === selectedProfile
  );

  async function loadProfiles() {
    const data = await api("/profiles");
    setProfiles(data);

    if (data.length > 0) {
      setSelectedProfile((current) => {
        if (current && data.some((p) => p._id === current)) {
          return current;
        }
        return data[0]._id;
      });
    }
  }

  useEffect(() => {
    loadProfiles().catch((err) => setError(err.message));
  }, []);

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

  async function createProfile(event) {
    event.preventDefault();

    await performAction(async () => {
      const topicList = topics
        .split(",")
        .map((topic) => topic.trim())
        .filter(Boolean);

      const created = await api("/profiles", "POST", {
        role,
        experienceLevel: level,
        topics: topicList
      });

      await loadProfiles();
      setSelectedProfile(created._id);

      setRole("");
      setTopics("");
      setLevel("Beginner");

      setNotice("Interview profile created successfully!");
    });
  }

  async function generateQuestions() {
    if (!selectedProfile) {
      setError("Please create or select an interview profile first.");
      return;
    }

    await performAction(async () => {
      const data = await api("/practice/generate", "POST", {
        profileId: selectedProfile,
        questionCount: Number(questionCount)
      });

      const text = data.practiceSet.questionsText;

      const parsed = text
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

      setQuestions(parsed);
      setSelectedQuestion(parsed[0] || "");
      setAnswer("");
      setFeedback("");

      setNotice("Interview questions generated and saved!");
    });
  }

  async function submitAnswer(event) {
    event.preventDefault();

    if (!selectedQuestion.trim() || !answer.trim()) {
      setError("Please select a question and enter your answer.");
      return;
    }

    await performAction(async () => {
      const data = await api("/practice/review", "POST", {
        profileId: selectedProfile,
        question: selectedQuestion,
        answer
      });

      setFeedback(data.review.feedback);
      setAnswer("");

      setNotice("Your answer has been evaluated and saved!");
    });
  }

  async function loadReviews() {
    if (!selectedProfile) {
      setError("Please select an interview profile first.");
      return;
    }

    await performAction(async () => {
      const data = await api(
        `/profiles/${selectedProfile}/reviews`
      );

      setReviews(data.reviews);
      setNotice(`${data.count} saved reviews loaded.`);
    });
  }

  function navigate(destination) {
    setPage(destination);
    setError("");
    setNotice("");

    if (destination === "History" && selectedProfile) {
      loadReviews();
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">AI</div>
          <div>
            <h2>InterviewLab</h2>
            <span>PREPARATION WORKSPACE</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="navigation">
          {[
            { name: "Dashboard", icon: "◫" },
            { name: "Profiles", icon: "◎" },
            { name: "Practice", icon: "✦" },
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
            <strong>AI Engine</strong>
            <small>Gemini connected</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="eyebrow">YOUR INTERVIEW JOURNEY</span>
            <h1>{page}</h1>
          </div>

          <div className="topbar-right">
            <span className="status-pill">
              <span className="online-dot"></span>
              Workspace active
            </span>
          </div>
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
                <span className="eyebrow light">WELCOME TO INTERVIEWLAB</span>
                <h2>Prepare smarter. Interview better.</h2>
                <p>
                  Practice technical interviews with AI-generated
                  questions and personalized feedback.
                </p>
                <button
                  className="primary-button"
                  onClick={() => navigate("Practice")}
                >
                  Start practising →
                </button>
              </div>
              <div className="banner-symbol">✦</div>
            </div>

            <div className="section-heading">
              <div>
                <h2>Your workspace</h2>
                <p>Manage your preparation journey.</p>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <span>INTERVIEW PROFILES</span>
                <strong>{profiles.length}</strong>
                <small>Saved candidate profiles</small>
              </div>

              <div className="stat-card">
                <span>SELECTED PROFILE</span>
                <strong className="stat-text">
                  {currentProfile?.role || "None"}
                </strong>
                <small>
                  {currentProfile?.experienceLevel || "Create a profile"}
                </small>
              </div>

              <div className="stat-card">
                <span>AI ENGINE</span>
                <strong className="stat-text">Gemini</strong>
                <small>Question generation and evaluation</small>
              </div>
            </div>

            <div className="action-grid">
              <button
                className="action-card"
                onClick={() => navigate("Profiles")}
              >
                <span className="action-icon">◎</span>
                <h3>Create a profile</h3>
                <p>Set your target role, experience and topics.</p>
                <span className="action-link">Manage profiles →</span>
              </button>

              <button
                className="action-card"
                onClick={() => navigate("Practice")}
              >
                <span className="action-icon">✦</span>
                <h3>Generate questions</h3>
                <p>Get tailored technical interview questions.</p>
                <span className="action-link">Start practice →</span>
              </button>

              <button
                className="action-card"
                onClick={() => navigate("History")}
              >
                <span className="action-icon">◷</span>
                <h3>Review your progress</h3>
                <p>Revisit your previous AI evaluations.</p>
                <span className="action-link">View history →</span>
              </button>
            </div>
          </section>
        )}

        {page === "Profiles" && (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <h2>Interview profiles</h2>
                <p>Define the role and skills you want to prepare for.</p>
              </div>
            </div>

            <div className="two-column">
              <div className="panel">
                <h3>Create a new profile</h3>

                <form onSubmit={createProfile} className="form">
                  <label>Target role</label>
                  <input
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Frontend Developer"
                    required
                    minLength={2}
                  />

                  <label>Experience level</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>

                  <label>Technical topics</label>
                  <textarea
                    value={topics}
                    onChange={(e) => setTopics(e.target.value)}
                    placeholder="JavaScript, React, CSS, HTML"
                    rows={4}
                    required
                  />

                  <small className="field-hint">
                    Separate topics using commas.
                  </small>

                  <button
                    className="primary-button full-button"
                    disabled={loading}
                  >
                    Create profile
                  </button>
                </form>
              </div>

              <div className="panel">
                <h3>Saved profiles</h3>

                {profiles.length === 0 ? (
                  <p className="empty-state">
                    No profiles created yet.
                  </p>
                ) : (
                  <div className="profile-list">
                    {profiles.map((profile) => (
                      <button
                        key={profile._id}
                        className={
                          selectedProfile === profile._id
                            ? "profile-item selected"
                            : "profile-item"
                        }
                        onClick={() => setSelectedProfile(profile._id)}
                      >
                        <div className="profile-avatar">
                          {profile.role.charAt(0).toUpperCase()}
                        </div>

                        <div className="profile-details">
                          <strong>{profile.role}</strong>
                          <small>{profile.experienceLevel}</small>
                          <small>{profile.topics.join(" · ")}</small>
                        </div>

                        <span className="selection-mark">
                          {selectedProfile === profile._id ? "✓" : "○"}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {page === "Practice" && (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <h2>AI interview practice</h2>
                <p>Generate questions and test your technical knowledge.</p>
              </div>
            </div>

            <div className="panel generator-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">QUESTION GENERATOR</span>
                  <h3>Configure your interview</h3>
                </div>
                <span className="ai-tag">✦ Gemini AI</span>
              </div>

              <label>Choose interview profile</label>
              <select
                value={selectedProfile}
                onChange={(e) => setSelectedProfile(e.target.value)}
              >
                <option value="">Select a profile</option>
                {profiles.map((profile) => (
                  <option key={profile._id} value={profile._id}>
                    {profile.role} — {profile.experienceLevel}
                  </option>
                ))}
              </select>

              {currentProfile && (
                <div className="profile-summary">
                  <strong>{currentProfile.role}</strong>
                  <span>{currentProfile.experienceLevel}</span>
                  <p>{currentProfile.topics.join(" · ")}</p>
                </div>
              )}

              <label>Number of questions</label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
                  <option key={number} value={number}>
                    {number} questions
                  </option>
                ))}
              </select>

              <button
                className="primary-button"
                onClick={generateQuestions}
                disabled={loading || !selectedProfile}
              >
                ✦ Generate interview questions
              </button>
            </div>

            {questions.length > 0 && (
              <div className="panel questions-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">YOUR PRACTICE SET</span>
                    <h3>Generated questions</h3>
                  </div>
                  <span className="count-tag">
                    {questions.length} items
                  </span>
                </div>

                <div className="question-list">
                  {questions.map((question, index) => (
                    <button
                      key={index}
                      className={
                        selectedQuestion === question
                          ? "question-item selected"
                          : "question-item"
                      }
                      onClick={() => {
                        setSelectedQuestion(question);
                        setFeedback("");
                      }}
                    >
                      <span className="question-number">
                        {index + 1}
                      </span>
                      <span>{question.replace(/^\d+[\.\)]\s*/, "")}</span>
                    </button>
                  ))}
                </div>

                <form onSubmit={submitAnswer} className="answer-form">
                  <h3>Submit your answer</h3>

                  <label>Selected question</label>
                  <textarea
                    value={selectedQuestion}
                    onChange={(e) => setSelectedQuestion(e.target.value)}
                    rows={2}
                    required
                  />

                  <label>Your answer</label>
                  <textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Explain your answer in your own words..."
                    rows={6}
                    required
                  />

                  <button
                    className="primary-button"
                    disabled={loading || !answer.trim()}
                  >
                    Evaluate my answer →
                  </button>
                </form>
              </div>
            )}

            {feedback && (
              <div className="panel feedback-panel">
                <span className="eyebrow">AI EVALUATION</span>
                <h3>Your interview feedback</h3>
                <pre>{feedback}</pre>
              </div>
            )}
          </section>
        )}

        {page === "History" && (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <h2>Review history</h2>
                <p>Explore your previous interview evaluations.</p>
              </div>

              <button
                className="secondary-button"
                onClick={loadReviews}
                disabled={loading || !selectedProfile}
              >
                ↻ Refresh
              </button>
            </div>

            <div className="panel">
              <label>Interview profile</label>

              <select
                value={selectedProfile}
                onChange={(e) => {
                  setSelectedProfile(e.target.value);
                  setReviews([]);
                }}
              >
                <option value="">Select a profile</option>
                {profiles.map((profile) => (
                  <option key={profile._id} value={profile._id}>
                    {profile.role}
                  </option>
                ))}
              </select>

              <button
                className="primary-button history-button"
                onClick={loadReviews}
                disabled={loading || !selectedProfile}
              >
                Load review history
              </button>
            </div>

            {reviews.length === 0 ? (
              <div className="empty-history">
                <span>◷</span>
                <h3>No reviews displayed</h3>
                <p>Load your saved reviews to see your feedback here.</p>
              </div>
            ) : (
              <div className="history-list">
                {reviews.map((review) => (
                  <article className="panel history-card" key={review._id}>
                    <div className="history-date">
                      {new Date(review.createdAt).toLocaleString()}
                    </div>

                    <h3>{review.question}</h3>

                    <div className="answer-box">
                      <strong>Your answer</strong>
                      <p>{review.answer}</p>
                    </div>

                    <div className="feedback-box">
                      <strong>AI feedback</strong>
                      <pre>{review.feedback}</pre>
                    </div>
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
