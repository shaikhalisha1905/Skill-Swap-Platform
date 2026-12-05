import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../Style/AdminApproval.css";

function AdminApproval() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));

  // ===============================
  // CHECK ADMIN
  // ===============================

  useEffect(() => {
    if (!user || user.role !== "admin") {
      setError("Access denied. Admin only.");
      setLoading(false);
      return;
    }

    fetchPendingSkills();
  }, []);

  // ===============================
  // GET PENDING SKILLS
  // ===============================

  const fetchPendingSkills = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/skills/admin/pending/${user._id}`
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to load skills.");
        return;
      }

      setSkills(data);

    } catch (error) {
      console.error(error);
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // APPROVE SKILL
  // ===============================

  const handleApprove = async (skillId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/skills/admin/approve/${skillId}/${user._id}`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to approve skill.");
        return;
      }

      setMessage("Skill approved successfully.");

      // Remove from pending list
      setSkills((prevSkills) =>
        prevSkills.filter((skill) => skill._id !== skillId)
      );

    } catch (error) {
      console.error(error);
      setError("Server error. Please try again.");
    }
  };

  // ===============================
  // REJECT SKILL
  // ===============================

  const handleReject = async (skillId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/skills/admin/reject/${skillId}/${user._id}`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to reject skill.");
        return;
      }

      setMessage("Skill rejected.");

      // Remove from pending list
      setSkills((prevSkills) =>
        prevSkills.filter((skill) => skill._id !== skillId)
      );

    } catch (error) {
      console.error(error);
      setError("Server error. Please try again.");
    }
  };

  // ===============================
  // NOT ADMIN
  // ===============================

  if (!user || user.role !== "admin") {
    return (
      <div className="admin-page">
        <div className="admin-error-card">
          <h2>Access Denied</h2>
          <p>Only administrators can access this page.</p>

          <Link to="/dashboard">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">

      {/* NAVBAR */}

      <nav className="admin-nav">

        <Link to="/admin-dashboard">
          ← Admin Dashboard
        </Link>

        <span className="admin-label">
          Admin Panel
        </span>

      </nav>

      {/* CONTENT */}

      <div className="admin-container">

        <h1>Skill Approval</h1>

        <p className="admin-subtitle"><br/>
          Review student skills and approve or reject them.
        </p>


        {/* MESSAGES */}

        {message && (
          <p className="admin-success">
            {message}
          </p>
        )}

        {error && (
          <p className="admin-error">
            {error}
          </p>
        )}


        {/* LOADING */}

        {loading && (
          <p className="admin-loading">
            Loading pending skills...
          </p>
        )}


        {/* NO SKILLS */}

        {!loading && skills.length === 0 && !error && (
          <div className="no-skills">
            <h3>No Pending Skills</h3>
            <p>
              There are no skills waiting for approval.
            </p>
          </div>
        )}


        {/* SKILL CARDS */}

        <div className="admin-skill-list">

          {skills.map((item) => (

            <div className="admin-skill-card" key={item._id}>

              <div className="skill-header">

                <div>
                  <h2>{item.skill}</h2>

                  <span className="category">
                    {item.category}
                  </span>
                </div>

                <span className="pending-badge">
                  Pending
                </span>

              </div>


              {/* STUDENT */}

              <div className="student-info">

                <p>
                  <strong>Student:</strong>{" "}
                  {item.userId?.name || "Unknown"}
                </p>

                <p>
                  <strong>Email:</strong>{" "}
                  {item.userId?.email || "Not available"}
                </p>

              </div>


              {/* DESCRIPTION */}

              <div className="skill-section">

                <h4>Description</h4>

                <p>
                  {item.description}
                </p>

              </div>


              {/* ADDITIONAL INFO */}

              {item.additionalInfo && (
                <div className="skill-section">

                  <h4>Additional Information</h4>

                  <p>
                    {item.additionalInfo}
                  </p>

                </div>
              )}


              {/* DOCUMENT */}

              {item.document && (
                <div className="document-section">

                  <strong>Supporting Document:</strong>

                  <a
                    href={`http://localhost:5000/uploads/${item.document}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Document
                  </a>

                </div>
              )}


              {/* ACTION BUTTONS */}

              <div className="admin-actions">

                <button
                  className="approve-btn"
                  onClick={() => handleApprove(item._id)}
                >
                  ✓ Approve
                </button>

                <button
                  className="reject-btn"
                  onClick={() => handleReject(item._id)}
                >
                  ✕ Reject
                </button>

              </div>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}

export default AdminApproval;