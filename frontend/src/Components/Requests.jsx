
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Style/Dashboard.css";

const API = "http://localhost:5000/api";

function Requests() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [loadingReceived, setLoadingReceived] = useState(true);
  const [loadingSent, setLoadingSent] = useState(true);

  const getUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  };

  const fetchReceivedRequests = async () => {
    const user = getUser();

    if (!user?._id) {
      setLoadingReceived(false);
      return;
    }

    try {
      const response = await fetch(
        `${API}/exchange/received/${user._id}`
      );
      const data = await response.json();

      if (response.ok) {
        setRequests(Array.isArray(data) ? data : []);
      } else {
        console.error(data.message || "Unable to load received requests.");
      }
    } catch (error) {
      console.error("Fetch received requests error:", error);
    } finally {
      setLoadingReceived(false);
    }
  };

  const fetchSentRequests = async () => {
    const user = getUser();

    if (!user?._id) {
      setLoadingSent(false);
      return;
    }

    try {
      const response = await fetch(
        `${API}/exchange/sent/${user._id}`
      );
      const data = await response.json();

      if (response.ok) {
        setSentRequests(Array.isArray(data) ? data : []);
      } else {
        console.error(data.message || "Unable to load sent requests.");
      }
    } catch (error) {
      console.error("Fetch sent requests error:", error);
    } finally {
      setLoadingSent(false);
    }
  };

  useEffect(() => {
    if (!getUser()?._id) {
      navigate("/login");
      return;
    }

    fetchReceivedRequests();
    fetchSentRequests();
  }, []);

  const handleRequestAction = async (requestId, action) => {
    try {
      const response = await fetch(
        `${API}/exchange/${action}/${requestId}`,
        { method: "PUT" }
      );

      const data = await response.json();

      if (response.ok) {
        alert(data.message || "Request updated successfully.");

        await Promise.all([
          fetchReceivedRequests(),
          fetchSentRequests(),
        ]);
      } else {
        alert(data.message || "Something went wrong.");
      }
    } catch (error) {
      console.error("Request action error:", error);
      alert("Server error. Please try again.");
    }
  };

  const downloadNotes = (requestId) => {
    const user = getUser();

    if (!user?._id) {
      navigate("/login");
      return;
    }

    const downloadUrl =
      `${API}/notes-document/${encodeURIComponent(requestId)}` +
      `?userId=${encodeURIComponent(user._id)}`;

    window.open(downloadUrl, "_blank", "noopener,noreferrer");
  };

  const requestTypeText = (type) => {
    if (type === "Learn") return "learn";
    if (type === "Notes") return "get notes/resources";
    return "exchange skills";
  };

  return (
    <div className="dashboard-page">
      <main className="dashboard-content">
        <section className="requests-section received-requests-section">
          <h2 className="section-title">Received Requests</h2>

          {loadingReceived && (
            <p className="request-message">Loading requests...</p>
          )}

          {!loadingReceived && requests.length === 0 && (
            <p className="request-message">No requests received yet.</p>
          )}

          <div className="request-list">
            {requests.map((request) => (
              <div
                className="request-card received-request-card"
                key={request._id}
              >
                <div className="request-info">
                  <h3>{request.sender?.name || "Student"}</h3>

                  <p>
                    wants to{" "}
                    <strong>{requestTypeText(request.requestType)}</strong>
                  </p>

                  <p>
                    <strong>Skill:</strong>{" "}
                    {request.requestedSkill?.skill ||
                      "Skill information unavailable"}
                  </p>

                  {request.requestType === "Exchange" &&
                    request.offeredSkill && (
                      <p>
                        <strong>They offer:</strong>{" "}
                        {request.offeredSkill.skill}
                      </p>
                    )}

                  <span
                    className={`request-status ${request.status?.toLowerCase()}`}
                  >
                    {request.status}
                  </span>

                  {request.requestType === "Notes" &&
                    request.status === "Accepted" && (
                      <p className="request-message">
                        Accepted. The requester can now access the notes.
                      </p>
                    )}
                </div>

                <div className="request-actions">
                  {request.status === "Pending" && (
                    <>
                      <button
                        className="accept-btn"
                        onClick={() =>
                          handleRequestAction(request._id, "accept")
                        }
                      >
                        Accept
                      </button>

                      <button
                        className="reject-btn"
                        onClick={() =>
                          handleRequestAction(request._id, "reject")
                        }
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {request.requestType === "Exchange" &&
                    request.status === "Accepted" && (
                      <button
                        className="accept-btn"
                        onClick={() =>
                          navigate(`/exchange/${request._id}`)
                        }
                      >
                        View Exchange
                      </button>
                    )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="requests-section sent-requests-section">
          <h2 className="section-title">My Sent Requests</h2>

          {loadingSent && (
            <p className="request-message">Loading sent requests...</p>
          )}

          {!loadingSent && sentRequests.length === 0 && (
            <p className="request-message">No sent requests yet.</p>
          )}

          <div className="request-list">
            {sentRequests.map((request) => (
              <div
                className="request-card sent-request-card"
                key={request._id}
              >
                <div className="request-info">
                  <h3>{request.receiver?.name || "Student"}</h3>

                  <p>
                    You requested to{" "}
                    <strong>{requestTypeText(request.requestType)}</strong>
                  </p>

                  <p>
                    <strong>Skill:</strong>{" "}
                    {request.requestedSkill?.skill ||
                      "Skill information unavailable"}
                  </p>

                  {request.requestType === "Exchange" &&
                    request.offeredSkill && (
                      <p>
                        <strong>You offer:</strong>{" "}
                        {request.offeredSkill.skill}
                      </p>
                    )}

                  <span
                    className={`request-status ${request.status?.toLowerCase()}`}
                  >
                    {request.status}
                  </span>

                  {request.requestType === "Notes" &&
                    request.status === "Pending" && (
                      <p className="request-message">
                        Notes will be available after the owner accepts your request.
                      </p>
                    )}

                  {request.requestType === "Notes" &&
                    request.status === "Rejected" && (
                      <p className="request-message">
                        Your request was rejected. Document access is unavailable.
                      </p>
                    )}

                  {request.requestType === "Notes" &&
                    request.status === "Accepted" && (
                      <div style={{ marginTop: "12px" }}>
                        <p className="request-message">
                          Your request was accepted. You can download the notes now.
                        </p>

                        <button
                          type="button"
                          className="accept-btn"
                          onClick={() => downloadNotes(request._id)}
                        >
                          Download Document
                        </button>
                      </div>
                    )}

                  {request.requestType === "Exchange" &&
                    request.status === "Accepted" && (
                      <div style={{ marginTop: "12px" }}>
                        <button
                          className="accept-btn"
                          onClick={() =>
                            navigate(`/exchange/${request._id}`)
                          }
                        >
                          View Exchange
                        </button>
                      </div>
                    )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Requests;
