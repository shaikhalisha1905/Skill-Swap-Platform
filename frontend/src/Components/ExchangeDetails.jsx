
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import "../Style/Dashboard.css";
import "../Style/ExchangeDetails.css";

function ExchangeDetails() {
  const { requestId } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [exchange, setExchange] = useState(null);
  const [learningPlan, setLearningPlan] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingTime, setMeetingTime] = useState("");

  // Empty initially: extra fields won't appear until a mode is selected.
  const [meetingMode, setMeetingMode] = useState("");
  const [meetingPlatform, setMeetingPlatform] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [meetingLocation, setMeetingLocation] = useState("");
  const [contactDetails, setContactDetails] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let currentUser = null;

    try {
      currentUser = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      currentUser = null;
    }

    if (!currentUser?._id) {
      navigate("/login");
      return;
    }

    setUser(currentUser);
    fetchDetails(currentUser._id);
  }, [requestId]);

  const fetchDetails = async (userId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/exchange/details/${requestId}?userId=${userId}`
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Could not load exchange.");
        navigate("/requests");
        return;
      }

      setExchange(data);
      setLearningPlan(data.learningPlan || "");

      setMeetingDate(
        data.meetingDate
          ? new Date(data.meetingDate).toISOString().slice(0, 10)
          : ""
      );

      setMeetingTime(data.meetingTime || "");

      // Start with no mode selected so extra fields remain hidden.
      setMeetingMode("");
      setMeetingPlatform(data.meetingPlatform || "");
      setMeetingLink(data.meetingLink || "");
      setMeetingLocation(data.meetingLocation || "");
      setContactDetails(data.contactDetails || "");
    } catch (error) {
      console.error("Exchange details error:", error);
      alert("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleModeChange = (event) => {
    const mode = event.target.value;
    setMeetingMode(mode);

    // Clear fields that belong to the other mode.
    if (mode === "Online") {
      setMeetingLocation("");
    } else if (mode === "In person") {
      setMeetingPlatform("");
      setMeetingLink("");
    }
  };

  const saveDetails = async (event) => {
    event.preventDefault();

    if (!user?._id || !exchange) return;

    if (!meetingMode) {
      alert("Please select a meeting mode.");
      return;
    }

    if (meetingMode === "Online") {
      if (!meetingPlatform || !meetingLink.trim()) {
        alert("Please select a platform and enter the meeting link.");
        return;
      }

      if (!/^https:\/\/.+/i.test(meetingLink.trim())) {
        alert("Please enter a meeting link starting with https://");
        return;
      }
    }

    if (meetingMode === "In person" && !meetingLocation.trim()) {
      alert("Please enter the meeting location.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/exchange/details/${requestId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: user._id,
            learningPlan,
            meetingDate: meetingDate || null,
            meetingTime,
            meetingMode,
            meetingPlatform:
              meetingMode === "Online" ? meetingPlatform : "",
            meetingLink:
              meetingMode === "Online" ? meetingLink.trim() : "",
            meetingLocation:
              meetingMode === "In person" ? meetingLocation.trim() : "",
            contactDetails,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Could not save details.");
        return;
      }

      alert(data.message || "Exchange details saved successfully.");
      await fetchDetails(user._id);
    } catch (error) {
      console.error("Save exchange error:", error);
      alert("Server error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const confirmCompletion = async () => {
    if (!user?._id || !exchange) return;

    const alreadyConfirmed =
      exchange.completionConfirmations?.some(
        (id) => String(id) === String(user._id)
      );

    if (alreadyConfirmed) {
      alert("You have already confirmed completion.");
      return;
    }

    if (
      !window.confirm(
        "Have you completed your skill exchange? Confirm your completion."
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/exchange/complete/${requestId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId: user._id }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Could not confirm completion.");
        return;
      }

      alert(data.message || "Completion confirmed.");
      await fetchDetails(user._id);
    } catch (error) {
      console.error("Completion error:", error);
      alert("Server error. Please try again.");
    }
  };

  if (loading || !exchange || !user) {
    return (
      <div className="dashboard-page exchange-details-page">
        <p className="exchange-message">Loading exchange details...</p>
      </div>
    );
  }

  const isSender =
    String(exchange.sender?._id) === String(user._id);

  const otherStudent = isSender
    ? exchange.receiver
    : exchange.sender;

  const mySkill = isSender
    ? exchange.offeredSkill
    : exchange.requestedSkill;

  const otherSkill = isSender
    ? exchange.requestedSkill
    : exchange.offeredSkill;

  const confirmations = exchange.completionConfirmations || [];

  const iConfirmed = confirmations.some(
    (id) => String(id) === String(user._id)
  );

  const otherConfirmed = confirmations.some(
    (id) => String(id) === String(otherStudent?._id)
  );

  const isCompleted = exchange.exchangeStatus === "Completed";

  return (
    <div className="dashboard-page exchange-details-page">
      <nav className="navbar">
        <h2>
          Skill<span>Swap</span>
        </h2>

        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/home">Home</Link>
          <Link to="/requests">Requests</Link>
          <Link to="/profile">Profile</Link>
        </div>
      </nav>

      <main className="exchange-details-content">
        <Link to="/requests" className="back-link">
          ← Back to Requests
        </Link>

        <h1>Skill Exchange Details</h1>

        <p className="exchange-subtitle">
          Plan your learning together and track your progress.
        </p>

        <section className="exchange-info-card">
          <h2>Exchange Participants</h2>

          <p>
            <strong>You:</strong> {user.name || "Student"}
          </p>

          <p>
            <strong>Exchange partner:</strong>{" "}
            {otherStudent?.name || "Student"}
          </p>

          <p>
            <strong>Your skill:</strong>{" "}
            {mySkill?.skill || "Not specified"}
          </p>

          <p>
            <strong>Partner's skill:</strong>{" "}
            {otherSkill?.skill || "Not specified"}
          </p>

          <p>
            <strong>Request status:</strong> {exchange.status}
          </p>

          <p>
            <strong>Exchange progress:</strong>{" "}
            <span
              className={`exchange-status ${
                isCompleted ? "completed" : "in-progress"
              }`}
            >
              {exchange.exchangeStatus}
            </span>
          </p>
        </section>

        <section className="exchange-info-card">
          <h2>Learning Plan & Meeting</h2>

          <form onSubmit={saveDetails} className="exchange-form">
            <label htmlFor="learningPlan">Learning plan</label>

            <textarea
              id="learningPlan"
              value={learningPlan}
              onChange={(e) => setLearningPlan(e.target.value)}
              placeholder="Example: HTML basics, CSS layouts, then a mini project..."
              maxLength={2000}
              rows={5}
              required
              disabled={isCompleted}
            />

            <label htmlFor="meetingDate">Meeting date</label>

            <input
              id="meetingDate"
              type="date"
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              disabled={isCompleted}
            />

            <label htmlFor="meetingTime">Meeting time</label>

            <input
              id="meetingTime"
              type="time"
              value={meetingTime}
              onChange={(e) => setMeetingTime(e.target.value)}
              disabled={isCompleted}
            />

            <label htmlFor="meetingMode">Meeting mode</label>

            <select
              id="meetingMode"
              value={meetingMode}
              onChange={handleModeChange}
              required
              disabled={isCompleted}
            >
              <option value="">-- Select Meeting Mode --</option>
              <option value="Online">Online</option>
              <option value="In person">In person</option>
            </select>

            {/* Online fields appear only after Online is selected */}
            {meetingMode === "Online" && (
              <div className="meeting-extra-fields">
                <label htmlFor="meetingPlatform">Online platform</label>

                <select
                  id="meetingPlatform"
                  value={meetingPlatform}
                  onChange={(e) => setMeetingPlatform(e.target.value)}
                  required
                  disabled={isCompleted}
                >
                  <option value="">-- Select Platform --</option>
                  <option value="Google Meet">Google Meet</option>
                  <option value="Zoom">Zoom</option>
                  <option value="Microsoft Teams">Microsoft Teams</option>
                </select>

                <label htmlFor="meetingLink">Meeting link</label>

                <input
                  id="meetingLink"
                  type="url"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://..."
                  maxLength={500}
                  required
                  disabled={isCompleted}
                />

                <p className="meeting-help-text">
                  Enter the HTTPS link for your online meeting.
                </p>
              </div>
            )}

            {/* Location appears only after In person is selected */}
            {meetingMode === "In person" && (
              <div className="meeting-extra-fields">
                <label htmlFor="meetingLocation">
                  Meeting location
                </label>

                <input
                  id="meetingLocation"
                  type="text"
                  value={meetingLocation}
                  onChange={(e) => setMeetingLocation(e.target.value)}
                  placeholder="Enter an agreed meeting location"
                  maxLength={300}
                  required
                  disabled={isCompleted}
                />
              </div>
            )}

            {/* Contact details appear only after a mode is selected */}
            {meetingMode !== "" && (
              <div className="meeting-extra-fields">
                <label htmlFor="contactDetails">
                  Contact details (optional)
                </label>

                <textarea
                  id="contactDetails"
                  value={contactDetails}
                  onChange={(e) => setContactDetails(e.target.value)}
                  placeholder="Share contact information if comfortable"
                  maxLength={200}
                  rows={2}
                  disabled={isCompleted}
                />

                <p className="meeting-help-text">
                  Share only information you are comfortable sharing.
                </p>
              </div>
            )}

            {!isCompleted && (
              <button
                type="submit"
                className="exchange-primary-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Exchange Details"}
              </button>
            )}
          </form>
        </section>

        <section className="exchange-info-card">
          <h2>Complete Your Exchange</h2>

          <p>
            Your confirmation:{" "}
            <strong>
              {iConfirmed ? "Confirmed" : "Not confirmed"}
            </strong>
          </p>

          <p>
            Partner's confirmation:{" "}
            <strong>{otherConfirmed ? "Confirmed" : "Waiting"}</strong>
          </p>

          {isCompleted ? (
            <p className="exchange-success">
              🎉 Both students confirmed. Skill exchange completed!
            </p>
          ) : (
            <button
              type="button"
              className="exchange-primary-btn"
              onClick={confirmCompletion}
              disabled={iConfirmed}
            >
              {iConfirmed
                ? "Waiting for Partner"
                : "Confirm Exchange Completed"}
            </button>
          )}
        </section>
      </main>
    </div>
  );
}

export default ExchangeDetails;
