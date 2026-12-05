import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import "../Style/Dashboard.css";
import "../Style/Exchange.css";
import "../Style/Feedback.css"

const API = "http://localhost:5000/api";

function Exchange() {
  const { requestId } = useParams();
  const navigate = useNavigate();

  const [exchange, setExchange] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [canReview, setCanReview] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const [form, setForm] = useState({
    learningPlan: "",
    meetingDate: "",
    meetingTime: "",
    meetingMode: "",
    meetingPlatform: "Google Meet",
    meetingLink: "",
    meetingLocation: "",
    contactDetails: "",
  });

  const getUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  };

  const loadFeedbackEligibility = async (userId) => {
    setFeedbackLoading(true);
    setFeedbackError("");

    try {
      const response = await fetch(
        `${API}/exchange/feedback/eligible/${userId}`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not check feedback eligibility.");
      }

      const eligibleRequests = Array.isArray(data)
        ? data
        : Array.isArray(data.requests)
        ? data.requests
        : Array.isArray(data.eligibleRequests)
        ? data.eligibleRequests
        : [];

      setCanReview(
        eligibleRequests.some(
          (item) => String(item._id) === String(requestId)
        )
      );
    } catch (err) {
      setCanReview(false);
      setFeedbackError(
        err.message || "Unable to check feedback eligibility."
      );
    } finally {
      setFeedbackLoading(false);
    }
  };

  const loadExchange = async () => {
    const user = getUser();

    if (!user?._id) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/exchange/details/${requestId}?userId=${user._id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load exchange.");
      }

      setExchange(data);

      setForm({
        learningPlan: data.learningPlan || "",
        meetingDate: data.meetingDate
          ? String(data.meetingDate).slice(0, 10)
          : "",
        meetingTime: data.meetingTime || "",
        meetingMode: "",
        meetingPlatform: data.meetingPlatform || "Google Meet",
        meetingLink: data.meetingLink || "",
        meetingLocation: data.meetingLocation || "",
        contactDetails: data.contactDetails || "",
      });

      await loadFeedbackEligibility(user._id);
    } catch (err) {
      setError(err.message || "Server error.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExchange();
  }, [requestId]);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const saveDetails = async (event) => {
    event.preventDefault();

    const user = getUser();

    if (!user?._id) {
      navigate("/login");
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API}/exchange/details/${requestId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: user._id,
            ...form,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save details.");
      }

      setMessage(data.message || "Exchange details saved.");
      await loadExchange();
    } catch (err) {
      setError(err.message || "Server error while saving details.");
    } finally {
      setSaving(false);
    }
  };

  const confirmCompletion = async () => {
    const user = getUser();

    if (!user?._id) {
      navigate("/login");
      return;
    }

    if (
      !window.confirm(
        "Have you completed your part of this skill exchange?"
      )
    ) {
      return;
    }

    setConfirming(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API}/exchange/complete/${requestId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: user._id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not confirm completion.");
      }

      setMessage(data.message || "Confirmation saved.");
      await loadExchange();
    } catch (err) {
      setError(err.message || "Server error while confirming.");
    } finally {
      setConfirming(false);
    }
  };

  const submitFeedback = async (event) => {
    event.preventDefault();

    const user = getUser();
    const comment = feedbackComment.trim();

    if (!user?._id) {
      navigate("/login");
      return;
    }

    if (!feedbackRating || feedbackRating < 1 || feedbackRating > 5) {
      setFeedbackError("Please select a rating from 1 to 5 stars.");
      return;
    }

    if (comment.length < 3 || comment.length > 500) {
      setFeedbackError("Comment must contain 3 to 500 characters.");
      return;
    }

    setSubmittingFeedback(true);
    setFeedbackError("");
    setFeedbackMessage("");

    try {
      const response = await fetch(
        `${API}/exchange/feedback/${requestId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: user._id,
            rating: Number(feedbackRating),
            comment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not submit feedback.");
      }

      setFeedbackMessage(
        data.message || "Feedback submitted successfully!"
      );
      setFeedbackRating(0);
      setFeedbackComment("");
      setCanReview(false);

      // Refresh the eligibility list after submitting feedback.
      await loadFeedbackEligibility(user._id);
    } catch (err) {
      setFeedbackError(err.message || "Server error while submitting feedback.");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-page exchange-page">
        <p className="exchange-notice">Loading exchange...</p>
      </div>
    );
  }

  if (!exchange) {
    return (
      <div className="dashboard-page exchange-page">
        <div className="exchange-container">
          <h2>Unable to Open Exchange</h2>
          <p className="exchange-error">
            {error || "Exchange details could not be found."}
          </p>
          <Link className="exchange-back-btn" to="/requests">
            Back to Requests
          </Link>
        </div>
      </div>
    );
  }

  const user = getUser();
  const userId = String(user?._id || "");
  const senderId = String(exchange.sender?._id || exchange.sender || "");
  const receiverId = String(
    exchange.receiver?._id || exchange.receiver || ""
  );

  const isParticipant = userId === senderId || userId === receiverId;

  const confirmations = (exchange.completionConfirmations || []).map(
    (item) => String(item?._id || item)
  );

  const currentUserConfirmed = confirmations.includes(userId);
  const senderConfirmed = confirmations.includes(senderId);
  const receiverConfirmed = confirmations.includes(receiverId);
  const isCompleted = exchange.exchangeStatus === "Completed";
  const detailsLocked = confirmations.length > 0 || isCompleted;

  const getOtherStudent = () => {
    if (userId === senderId) {
      return exchange.receiver?.name || "Student";
    }

    return exchange.sender?.name || "Student";
  };

  return (
    <div className="dashboard-page exchange-page">
      
      <main className="exchange-container">
        <div className="exchange-heading">
          <div>
            <p className="exchange-eyebrow">SKILLSWAP WORKSPACE</p>
            <h1>Skill Exchange</h1>
            <p>Plan your exchange, save the details, and confirm completion.</p>
          </div>

          <span
            className={`exchange-status ${
              isCompleted ? "completed" : "in-progress"
            }`}
          >
            {exchange.exchangeStatus || "Not Started"}
          </span>
        </div>

        {error && (
          <div className="exchange-alert error" role="alert">
            {error}
          </div>
        )}

        {message && (
          <div className="exchange-alert success" role="status">
            {message}
          </div>
        )}

        <section className="exchange-card">
          <h2>Exchange Participants</h2>

          <div className="exchange-participants">
            <div className="participant-box">
              <span className="participant-label">Student 1</span>
              <strong>{exchange.sender?.name || "Student"}</strong>
              {exchange.sender?.email && <span>{exchange.sender.email}</span>}
            </div>

            <div className="exchange-arrow">↔</div>

            <div className="participant-box">
              <span className="participant-label">Student 2</span>
              <strong>{exchange.receiver?.name || "Student"}</strong>
              {exchange.receiver?.email && (
                <span>{exchange.receiver.email}</span>
              )}
            </div>
          </div>

          <div className="exchange-skills">
            <p>
              <strong>Requested skill:</strong>{" "}
              {exchange.requestedSkill?.skill || "Not specified"}
            </p>
            <p>
              <strong>Offered skill:</strong>{" "}
              {exchange.offeredSkill?.skill || "Not specified"}
            </p>
          </div>
        </section>

        <section className="exchange-card">
          <h2>Plan Your Exchange</h2>

          {detailsLocked ? (
            <p className="exchange-notice">
              Exchange details are locked because a participant has confirmed
              completion.
            </p>
          ) : (
            <form onSubmit={saveDetails} className="exchange-form">
              <label htmlFor="learningPlan">Learning Plan</label>
              <textarea
                id="learningPlan"
                name="learningPlan"
                value={form.learningPlan}
                onChange={updateField}
                placeholder="Write what you will teach and learn..."
                maxLength={2000}
                required
              />

              <div className="exchange-form-grid">
                <div>
                  <label htmlFor="meetingDate">Meeting Date</label>
                  <input
                    id="meetingDate"
                    type="date"
                    name="meetingDate"
                    value={form.meetingDate}
                    onChange={updateField}
                  />
                </div>

                <div>
                  <label htmlFor="meetingTime">Meeting Time</label>
                  <input
                    id="meetingTime"
                    type="time"
                    name="meetingTime"
                    value={form.meetingTime}
                    onChange={updateField}
                  />
                </div>
              </div>

<label htmlFor="meetingMode">Meeting Mode</label>
<select
  id="meetingMode"
  name="meetingMode"
  value={form.meetingMode}
  onChange={(event) => {
    const { value } = event.target;

    setForm((previous) => ({
      ...previous,
      meetingMode: value,
      meetingPlatform: "Google Meet",
      meetingLink: "",
      meetingLocation: "",
    }));
  }}
  required
>
  <option value="">-- Select Mode --</option>
  <option value="Online">Online</option>
  <option value="In person">In Person</option>
</select>

{form.meetingMode === "Online" && (
  <>
    <label htmlFor="meetingPlatform">Platform</label>
    <select
      id="meetingPlatform"
      name="meetingPlatform"
      value={form.meetingPlatform}
      onChange={updateField}
      required
    >
      <option value="Google Meet">Google Meet</option>
      <option value="Zoom">Zoom</option>
      <option value="Microsoft Teams">Microsoft Teams</option>
    </select>

    <label htmlFor="meetingLink">Meeting Link (HTTPS)</label>
    <input
      id="meetingLink"
      type="url"
      name="meetingLink"
      value={form.meetingLink}
      onChange={updateField}
      placeholder="https://..."
      pattern="https://.*"
      title="Please enter a valid HTTPS meeting link."
      required
    />
  </>
)}

{form.meetingMode === "In person" && (
  <>
    <label htmlFor="meetingLocation">Meeting Location</label>
    <input
      id="meetingLocation"
      name="meetingLocation"
      value={form.meetingLocation}
      onChange={updateField}
      placeholder="Enter a mutually agreed location"
      required
    />
  </>
)}

              <label htmlFor="contactDetails">
                Contact Details (Optional)
              </label>
              <input
                id="contactDetails"
                name="contactDetails"
                value={form.contactDetails}
                onChange={updateField}
                maxLength={200}
                placeholder="Optional contact information"
              />

              <button
                type="submit"
                className="exchange-primary-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Exchange Details"}
              </button>
            </form>
          )}
        </section>

        <section className="exchange-card completion-card">
          <h2>Confirm Completion</h2>
          <p>
            Both students must confirm completion before the exchange status
            becomes Completed.
          </p>

          <div className="confirmation-list">
            <div className="confirmation-row">
              <span>{exchange.sender?.name || "Student 1"}</span>
              <span className={senderConfirmed ? "confirmed" : "waiting"}>
                {senderConfirmed ? "Confirmed" : "Waiting"}
              </span>
            </div>

            <div className="confirmation-row">
              <span>{exchange.receiver?.name || "Student 2"}</span>
              <span className={receiverConfirmed ? "confirmed" : "waiting"}>
                {receiverConfirmed ? "Confirmed" : "Waiting"}
              </span>
            </div>
          </div>

          {!isParticipant && (
            <p className="exchange-error">
              You are not a participant in this exchange.
            </p>
          )}

          {isCompleted ? (
            <div className="exchange-completed-message">
              ✓ Both students confirmed. Exchange completed!
            </div>
          ) : currentUserConfirmed ? (
            <div className="exchange-notice">
              Your confirmation is saved. Waiting for the other student.
            </div>
          ) : (
            <button
              type="button"
              className="exchange-primary-btn"
              onClick={confirmCompletion}
              disabled={confirming || !isParticipant}
            >
              {confirming ? "Confirming..." : "Confirm My Completion"}
            </button>
          )}

          <button
            type="button"
            className="exchange-secondary-btn"
            onClick={loadExchange}
          >
            Refresh Exchange Status
          </button>
        </section>

        <section className="exchange-card exchange-feedback-card">
          <h2>Feedback &amp; Rating</h2>

          {!isCompleted ? (
            <p className="exchange-notice">
              You can review your experience here after the exchange is
              completed and both students have confirmed completion.
            </p>
          ) : feedbackLoading ? (
            <p className="exchange-notice">Checking feedback eligibility...</p>
          ) : canReview ? (
            <>
              <p>
                Share your experience with <strong>{getOtherStudent()}</strong>.
              </p>

              <form onSubmit={submitFeedback} className="exchange-form">
                <label>Rate Your Exchange</label>

                <div className="exchange-rating-stars" role="group">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                      aria-pressed={feedbackRating === star}
                      disabled={submittingFeedback}
                      onClick={() => setFeedbackRating(star)}
                      className={
                        star <= feedbackRating ? "selected" : ""
                      }
                    >
                      ★
                    </button>
                  ))}
                </div>

                <label htmlFor="exchange-feedback-comment">
                  Your Feedback
                </label>

                <textarea
                  id="exchange-feedback-comment"
                  value={feedbackComment}
                  onChange={(event) =>
                    setFeedbackComment(event.target.value)
                  }
                  placeholder="Share your experience (3–500 characters)"
                  minLength={3}
                  maxLength={500}
                  rows={4}
                  required
                  disabled={submittingFeedback}
                />

                <p className="exchange-character-count">
                  {feedbackComment.length}/500 characters
                </p>

                <button
                  type="submit"
                  className="exchange-primary-btn"
                  disabled={submittingFeedback}
                >
                  {submittingFeedback ? "Submitting..." : "Submit Feedback"}
                </button>
              </form>
            </>
          ) : (
            <p className="exchange-notice">
              {feedbackError ||
                "Feedback has already been submitted or is not available for this exchange."}
            </p>
          )}

          {feedbackError && canReview && (
            <p className="exchange-error" role="alert">
              {feedbackError}
            </p>
          )}

          {feedbackMessage && (
            <p className="exchange-feedback-success" role="status">
              {feedbackMessage}
            </p>
          )}
        </section>

        <button
          type="button"
          className="exchange-secondary-btn"
          onClick={() => navigate("/requests")}
        >
          Back to Requests
        </button>
      </main>
    </div>
  );
}

export default Exchange;