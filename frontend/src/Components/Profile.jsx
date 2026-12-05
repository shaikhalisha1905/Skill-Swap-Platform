
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../Style/Profile.css";

const API = "http://localhost:5000/api";

function readUser() {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
}

function initials(name = "Student") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function normalizeStatus(status) {
  const value = String(status || "Pending").toLowerCase();

  if (value === "approved") return "Approved";
  if (value === "accepted") return "Accepted";
  if (value === "rejected") return "Rejected";

  return "Pending";
}

function Profile() {
  const [user, setUser] = useState(readUser);
  const [skills, setSkills] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(true);

  const [feedbackData, setFeedbackData] = useState({
    averageRating: 0,
    totalReviews: 0,
    reviews: [],
  });
  const [loadingFeedback, setLoadingFeedback] = useState(true);

  const [skillsToLearn, setSkillsToLearn] = useState([]);
  const [skillsToTeach, setSkillsToTeach] = useState([]);
  const [learnInput, setLearnInput] = useState("");
  const [teachInput, setTeachInput] = useState("");
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [preferenceMessage, setPreferenceMessage] = useState("");
  const [preferenceError, setPreferenceError] = useState(false);

  useEffect(() => {
    const loggedInUser = readUser();

    if (!loggedInUser?._id) {
      setLoading(false);
      setLoadingRequests(false);
      setLoadingFeedback(false);
      return;
    }

    setUser(loggedInUser);

    const loadProfile = async () => {
      try {
        const [skillsResponse, profileResponse] = await Promise.all([
          fetch(`${API}/skills/my-skills/${loggedInUser._id}`),
          fetch(`${API}/profile/${loggedInUser._id}`),
        ]);

        const skillsData = await skillsResponse.json();
        const profileData = await profileResponse.json();

        if (skillsResponse.ok && Array.isArray(skillsData)) {
          setSkills(skillsData);
        }

        if (profileResponse.ok) {
          setSkillsToLearn(
            Array.isArray(profileData.skillsToLearn)
              ? profileData.skillsToLearn
              : []
          );

          setSkillsToTeach(
            Array.isArray(profileData.skillsToTeach)
              ? profileData.skillsToTeach
              : []
          );
        }
      } catch (error) {
        console.error("Profile loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    const loadRequests = async () => {
      try {
        const [sentResponse, receivedResponse] = await Promise.all([
          fetch(`${API}/exchange/sent/${loggedInUser._id}`),
          fetch(`${API}/exchange/received/${loggedInUser._id}`),
        ]);

        const sentData = await sentResponse.json();
        const receivedData = await receivedResponse.json();

        if (sentResponse.ok) {
          setSentRequests(
            Array.isArray(sentData)
              ? sentData
              : Array.isArray(sentData.requests)
                ? sentData.requests
                : []
          );
        }

        if (receivedResponse.ok) {
          setReceivedRequests(
            Array.isArray(receivedData)
              ? receivedData
              : Array.isArray(receivedData.requests)
                ? receivedData.requests
                : []
          );
        }
      } catch (error) {
        console.error("Request statistics error:", error);
      } finally {
        setLoadingRequests(false);
      }
    };

    const loadFeedback = async () => {
      try {
        const response = await fetch(
          `${API}/exchange/feedback/user/${loggedInUser._id}`
        );

        const data = await response.json();

        if (response.ok) {
          setFeedbackData({
            averageRating: Number(data.averageRating) || 0,
            totalReviews: Number(data.totalReviews) || 0,
            reviews: Array.isArray(data.reviews) ? data.reviews : [],
          });
        } else {
          console.error("Feedback loading error:", data.message);
        }
      } catch (error) {
        console.error("Feedback loading error:", error);
      } finally {
        setLoadingFeedback(false);
      }
    };

    loadProfile();
    loadRequests();
    loadFeedback();
  }, []);

  const approvedSkills = skills.filter(
    (item) => normalizeStatus(item.status) === "Approved"
  );

  const pendingSkills = skills.filter(
    (item) => normalizeStatus(item.status) === "Pending"
  );

  const allRequests = [...sentRequests, ...receivedRequests];

  const pendingRequests = allRequests.filter(
    (item) => normalizeStatus(item.status) === "Pending"
  ).length;

  const acceptedRequests = allRequests.filter(
    (item) => normalizeStatus(item.status) === "Accepted"
  ).length;

  const rejectedRequests = allRequests.filter(
    (item) => normalizeStatus(item.status) === "Rejected"
  ).length;

  const requestTotal = allRequests.length;

  const barWidth = (value) =>
    requestTotal ? `${(value / requestTotal) * 100}%` : "0%";

  const addLearnSkill = () => {
    const skill = learnInput.trim();

    if (!skill) return;

    if (
      skillsToLearn.some(
        (item) => item.toLowerCase() === skill.toLowerCase()
      )
    ) {
      setLearnInput("");
      return;
    }

    setSkillsToLearn((previous) => [...previous, skill]);
    setLearnInput("");
    setPreferenceMessage("");
  };

  const addTeachSkill = () => {
    const skill = teachInput.trim();

    if (!skill) return;

    if (
      skillsToTeach.some(
        (item) => item.toLowerCase() === skill.toLowerCase()
      )
    ) {
      setTeachInput("");
      return;
    }

    setSkillsToTeach((previous) => [...previous, skill]);
    setTeachInput("");
    setPreferenceMessage("");
  };

  const removeLearnSkill = (skill) => {
    setSkillsToLearn((previous) =>
      previous.filter((item) => item !== skill)
    );
    setPreferenceMessage("");
  };

  const removeTeachSkill = (skill) => {
    setSkillsToTeach((previous) =>
      previous.filter((item) => item !== skill)
    );
    setPreferenceMessage("");
  };

  const savePreferences = async () => {
    if (!user?._id) return;

    setSavingPreferences(true);
    setPreferenceMessage("");
    setPreferenceError(false);

    try {
      const response = await fetch(
        `${API}/profile/${user._id}/preferences`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            skillsToLearn,
            skillsToTeach,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setPreferenceMessage(
          "Your learning and teaching preferences have been saved."
        );

        const updatedUser = {
          ...user,
          skillsToLearn,
          skillsToTeach,
        };

        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
      } else {
        setPreferenceError(true);
        setPreferenceMessage(
          data.message || "Unable to save preferences."
        );
      }
    } catch (error) {
      console.error("Save preferences error:", error);
      setPreferenceError(true);
      setPreferenceMessage("Server error. Please try again.");
    } finally {
      setSavingPreferences(false);
    }
  };

  if (!user?._id) {
    return (
      <div className="profile-page">
        <div className="profile-error">
          <div className="profile-error-icon">!</div>
          <h2>Please Login First</h2>
          <p>Login to view your profile and activity.</p>
          <Link to="/login" className="profile-primary-btn">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const profileImage =
    user.profilePicture || user.profileImage || user.avatar || "";

  const recentRequests = [...allRequests]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 4);

  return (
    <div className="profile-page">
      <main className="profile-container">
        {/* PROFILE HEADER */}
        <section className="profile-hero">
          <div className="profile-hero-left">
            {profileImage ? (
              <img
                className="profile-avatar"
                src={profileImage}
                alt="Profile"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="profile-avatar profile-avatar-initials">
                {initials(user.name)}
              </div>
            )}

            <div className="profile-hero-info">
              <span className="profile-member-label">
                SKILLSWAP MEMBER
              </span>
              <h1>{user.name || "Student"}</h1>
              <p>{user.email}</p>
              <span className="profile-role-badge">
                {user.role === "admin" ? "Admin Account" : "Student Account"}
              </span>
            </div>
          </div>

          <Link to="/dashboard" className="profile-outline-btn">
            ← Dashboard
          </Link>
        </section>

        {/* PERSONAL INFORMATION */}
        <section className="profile-card">
          <div className="profile-section-heading">
            <div>
              <span className="profile-eyebrow">ACCOUNT</span>
              <h2>Personal Information</h2>
              <p>Your registered account details.</p>
            </div>
          </div>

          <div className="profile-info-grid">
            <div className="profile-info-item">
              <span>Full Name</span>
              <strong>{user.name || "Not available"}</strong>
            </div>

            <div className="profile-info-item">
              <span>Email Address</span>
              <strong className="profile-email-value">
                {user.email || "Not available"}
              </strong>
            </div>

            <div className="profile-info-item">
              <span>Account Type</span>
              <strong>
                {user.role === "admin" ? "Administrator" : "Student"}
              </strong>
            </div>
          </div>
        </section>

        {/* SKILL STATISTICS */}
        <section className="profile-card">
          <div className="profile-section-heading">
            <div>
              <span className="profile-eyebrow">YOUR PROGRESS</span>
              <h2>My Skill Statistics</h2>
              <p>Track the skills you have added to SkillSwap.</p>
            </div>
          </div>

          {loading ? (
            <p className="profile-loading">Loading skill statistics...</p>
          ) : (
            <div className="profile-stats-grid">
              <div className="profile-stat-card purple-stat">
                <span className="profile-stat-icon">✦</span>
                <span>Total Skills</span>
                <strong>{skills.length}</strong>
                <small>All your submitted skills</small>
              </div>

              <div className="profile-stat-card green-stat">
                <span className="profile-stat-icon">✓</span>
                <span>Approved Skills</span>
                <strong>{approvedSkills.length}</strong>
                <small>Available on SkillSwap</small>
              </div>

              <div className="profile-stat-card orange-stat">
                <span className="profile-stat-icon">◷</span>
                <span>Pending Skills</span>
                <strong>{pendingSkills.length}</strong>
                <small>Awaiting admin approval</small>
              </div>
            </div>
          )}
        </section>

        {/* REQUEST ANALYTICS */}
        <section className="profile-card">
          <div className="profile-section-heading">
            <div>
              <span className="profile-eyebrow">ACTIVITY REPORT</span>
              <h2>My Request Analytics</h2>
              <p>See the requests you sent and received.</p>
            </div>
            <Link to="/requests" className="profile-text-link">
              Manage Requests →
            </Link>
          </div>

          {loadingRequests ? (
            <p className="profile-loading">Loading request analytics...</p>
          ) : (
            <>
              <div className="profile-request-stats">
                <div className="request-stat-box">
                  <span className="request-stat-symbol sent-symbol">↗</span>
                  <div>
                    <span>Requests Sent</span>
                    <strong>{sentRequests.length}</strong>
                  </div>
                </div>

                <div className="request-stat-box">
                  <span className="request-stat-symbol received-symbol">↓</span>
                  <div>
                    <span>Requests Received</span>
                    <strong>{receivedRequests.length}</strong>
                  </div>
                </div>
              </div>

              <div className="profile-graph-layout">
                <div className="profile-graph">
                  <div className="profile-graph-title">
                    <h3>Request Status</h3>
                    <span>{requestTotal} total records</span>
                  </div>

                  {requestTotal === 0 ? (
                    <div className="profile-empty-state">
                      <span>📊</span>
                      <strong>No request activity yet</strong>
                      <p>Your request graph will appear after activity begins.</p>
                    </div>
                  ) : (
                    <div className="profile-bars">
                      <div className="profile-bar-row">
                        <div className="profile-bar-label">
                          <span>
                            <i className="bar-dot pending-dot" />
                            Pending
                          </span>
                          <strong>{pendingRequests}</strong>
                        </div>
                        <div className="profile-bar-track">
                          <div
                            className="profile-bar-fill pending-fill"
                            style={{ width: barWidth(pendingRequests) }}
                          />
                        </div>
                      </div>

                      <div className="profile-bar-row">
                        <div className="profile-bar-label">
                          <span>
                            <i className="bar-dot accepted-dot" />
                            Accepted
                          </span>
                          <strong>{acceptedRequests}</strong>
                        </div>
                        <div className="profile-bar-track">
                          <div
                            className="profile-bar-fill accepted-fill"
                            style={{ width: barWidth(acceptedRequests) }}
                          />
                        </div>
                      </div>

                      <div className="profile-bar-row">
                        <div className="profile-bar-label">
                          <span>
                            <i className="bar-dot rejected-dot" />
                            Rejected
                          </span>
                          <strong>{rejectedRequests}</strong>
                        </div>
                        <div className="profile-bar-track">
                          <div
                            className="profile-bar-fill rejected-fill"
                            style={{ width: barWidth(rejectedRequests) }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="profile-recent-panel">
                  <div className="profile-graph-title">
                    <h3>Recent Requests</h3>
                    <Link to="/requests">View all</Link>
                  </div>

                  {recentRequests.length === 0 ? (
                    <div className="profile-empty-state compact-empty">
                      <span>📬</span>
                      <strong>No recent requests</strong>
                      <p>New activity will appear here.</p>
                    </div>
                  ) : (
                    <div className="profile-recent-list">
                      {recentRequests.map((request, index) => {
                        const isSent = sentRequests.some(
                          (item) => item._id === request._id
                        );
                        const status = normalizeStatus(request.status);
                        const otherPerson = isSent
                          ? request.receiver?.name || "Student"
                          : request.sender?.name || "Student";
                        const skillName =
                          request.requestedSkill?.skill || "Skill request";

                        return (
                          <div
                            className="profile-recent-item"
                            key={request._id || index}
                          >
                            <div className="profile-recent-avatar">
                              {initials(otherPerson)}
                            </div>

                            <div className="profile-recent-details">
                              <strong>{skillName}</strong>
                              <span>
                                {isSent ? "Sent to " : "Received from "}
                                {otherPerson}
                              </span>
                            </div>

                            <span
                              className={`profile-request-status ${status.toLowerCase()}`}
                            >
                              {status}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </section>

        {/* FEEDBACK AND RATINGS */}
        <section className="profile-card feedback-card">
          <div className="profile-section-heading">
            <div>
              <span className="profile-eyebrow">COMMUNITY FEEDBACK</span>
              <h2>My Ratings & Reviews</h2>
              <p>See feedback shared by your learning partners.</p>
            </div>
          </div>

          {loadingFeedback ? (
            <p className="profile-loading">Loading ratings and reviews...</p>
          ) : (
            <>
              <div className="feedback-summary">
                <div className="feedback-rating-number">
                  <strong>
                    {feedbackData.totalReviews > 0
                      ? feedbackData.averageRating.toFixed(1)
                      : "—"}
                  </strong>

                  <div className="feedback-stars">
                    {"★".repeat(
                      Math.max(
                        0,
                        Math.min(5, Math.round(feedbackData.averageRating))
                      )
                    )}
                    <span>
                      {"★".repeat(
                        5 -
                          Math.max(
                            0,
                            Math.min(5, Math.round(feedbackData.averageRating))
                          )
                      )}
                    </span>
                  </div>

                  <small>
                    {feedbackData.totalReviews}{" "}
                    {feedbackData.totalReviews === 1 ? "review" : "reviews"}
                  </small>
                </div>

                <div className="feedback-summary-text">
                  <h3>
                    {feedbackData.totalReviews > 0
                      ? "Your community rating"
                      : "Your journey starts here"}
                  </h3>
                  <p>
                    {feedbackData.totalReviews > 0
                      ? "Keep sharing your knowledge and helping other students learn."
                      : "Complete a skill exchange and ask your learning partner to leave feedback."}
                  </p>
                </div>
              </div>

              <div className="feedback-review-list">
                <h3>Reviews from Students</h3>

                {feedbackData.reviews.length === 0 ? (
                  <div className="profile-empty-state">
                    <span>☆</span>
                    <strong>No reviews yet</strong>
                    <p>
                      Feedback will appear here after a completed skill
                      exchange has been rated.
                    </p>
                  </div>
                ) : (
                  feedbackData.reviews.map((review) => (
                    <article
                      className="feedback-review-item"
                      key={review._id}
                    >
                      <div className="feedback-review-header">
                        <div className="feedback-review-avatar">
                          {initials(review.reviewer?.name || "Student")}
                        </div>

                        <div className="feedback-review-person">
                          <strong>
                            {review.reviewer?.name || "Student"}
                          </strong>
                          <small>
                            {review.createdAt
                              ? new Date(review.createdAt).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )
                              : ""}
                          </small>
                        </div>

                        <span className="feedback-review-stars">
                          {"★".repeat(
                            Math.max(
                              0,
                              Math.min(5, Number(review.rating) || 0)
                            )
                          )}
                          <span>
                            {"★".repeat(
                              5 -
                                Math.max(
                                  0,
                                  Math.min(5, Number(review.rating) || 0)
                                )
                            )}
                          </span>
                        </span>
                      </div>

                      <p className="feedback-review-comment">
                        {review.comment}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </>
          )}
        </section>

        {/* MY SKILLS */}
        <section className="profile-card">
          <div className="profile-section-heading profile-skills-heading">
            <div>
              <span className="profile-eyebrow">SKILL PORTFOLIO</span>
              <h2>My Skills</h2>
              <p>Skills you have added and their approval status.</p>
            </div>
            <Link to="/my-skills" className="profile-primary-btn">
              View My Skills
            </Link>
          </div>

          {loading ? (
            <p className="profile-loading">Loading your skills...</p>
          ) : skills.length === 0 ? (
            <div className="profile-empty-state">
              <span>✦</span>
              <strong>You haven't added any skills yet.</strong>
              <p>Add a skill to start sharing your knowledge.</p>
              <Link to="/add-skill" className="profile-primary-btn">
                + Add a Skill
              </Link>
            </div>
          ) : (
            <div className="profile-skill-list">
              {skills.map((item) => {
                const status = normalizeStatus(item.status);

                return (
                  <div className="profile-skill-item" key={item._id}>
                    <div className="profile-skill-icon">✦</div>

                    <div className="profile-skill-details">
                      <strong>{item.skill}</strong>
                      <span>{item.category || "General skill"}</span>
                    </div>

                    <span
                      className={`profile-skill-status ${status.toLowerCase()}`}
                    >
                      {status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* LEARNING AND TEACHING */}
        <section className="profile-card preference-card">
          <div className="profile-section-heading">
            <div>
              <span className="profile-eyebrow">
                PERSONALIZE YOUR JOURNEY
              </span>
              <h2>My Learning & Teaching</h2>
              <p>
                Tell the community what you want to learn and what you can
                teach.
              </p>
            </div>
            <div className="profile-heading-icon">✎</div>
          </div>

          <div className="preference-form-grid">
            <div className="preference-form-section learn-preference">
              <div className="preference-title-row">
                <div className="preference-form-icon">↗</div>
                <div>
                  <h3>Skills I Want to Learn</h3>
                  <p>Add the skills you are interested in learning.</p>
                </div>
              </div>

              <form
                className="preference-input"
                onSubmit={(event) => {
                  event.preventDefault();
                  addLearnSkill();
                }}
              >
                <input
                  type="text"
                  placeholder="e.g. JavaScript, UI Design"
                  value={learnInput}
                  onChange={(event) => setLearnInput(event.target.value)}
                  maxLength={60}
                />
                <button type="submit">+ Add</button>
              </form>

              <div className="preference-tags">
                {skillsToLearn.length === 0 ? (
                  <p className="preference-empty">
                    Your learning interests will appear here.
                  </p>
                ) : (
                  skillsToLearn.map((skill) => (
                    <span className="preference-tag" key={skill}>
                      {skill}
                      <button
                        type="button"
                        aria-label={`Remove ${skill}`}
                        onClick={() => removeLearnSkill(skill)}
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="preference-form-section teach-preference">
              <div className="preference-title-row">
                <div className="preference-form-icon">✓</div>
                <div>
                  <h3>Skills I Can Teach</h3>
                  <p>Add skills you can share with other students.</p>
                </div>
              </div>

              <form
                className="preference-input"
                onSubmit={(event) => {
                  event.preventDefault();
                  addTeachSkill();
                }}
              >
                <input
                  type="text"
                  placeholder="e.g. HTML, Photoshop"
                  value={teachInput}
                  onChange={(event) => setTeachInput(event.target.value)}
                  maxLength={60}
                />
                <button type="submit">+ Add</button>
              </form>

              <div className="preference-tags">
                {skillsToTeach.length === 0 ? (
                  <p className="preference-empty">
                    Your teaching skills will appear here.
                  </p>
                ) : (
                  skillsToTeach.map((skill) => (
                    <span className="preference-tag" key={skill}>
                      {skill}
                      <button
                        type="button"
                        aria-label={`Remove ${skill}`}
                        onClick={() => removeTeachSkill(skill)}
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="preference-save-row">
            <p>Remember to save your changes before leaving this page.</p>
            <button
              className="save-preferences-btn"
              onClick={savePreferences}
              disabled={savingPreferences}
            >
              {savingPreferences ? "Saving..." : "Save Preferences"}
            </button>
          </div>

          {preferenceMessage && (
            <p
              className={`preference-message ${
                preferenceError ? "preference-message-error" : ""
              }`}
            >
              {preferenceMessage}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

export default Profile;
