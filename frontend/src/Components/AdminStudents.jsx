import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../Style/AdminStudents.css";

const API = "http://localhost:5000/api/admin";

function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [skillFilter, setSkillFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const fetchStudents = async () => {
    if (!user || user.role !== "admin" || !user._id) {
      setError("Access denied. Admin only.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API}/dashboard/${user._id}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to load students."
        );
      }

      setStudents(
        Array.isArray(result.students) ? result.students : []
      );
    } catch (err) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const toggleBlock = async (student) => {
    const newBlockedStatus = !student.isBlocked;

    setUpdatingId(student._id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API}/students/${student._id}/block`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            adminId: user._id,
            isBlocked: newBlockedStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to update student status."
        );
      }

      setStudents((currentStudents) =>
        currentStudents.map((item) =>
          item._id === student._id
            ? {
                ...item,
                isBlocked: result.student?.isBlocked
                  ?? newBlockedStatus,
              }
            : item
        )
      );

      setMessage(
        result.message ||
          (newBlockedStatus
            ? "Student blocked successfully."
            : "Student unblocked successfully.")
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setUpdatingId("");
    }
  };

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        (student.name || "").toLowerCase().includes(searchText) ||
        (student.email || "").toLowerCase().includes(searchText);

      const skills = Array.isArray(student.skills)
        ? student.skills
        : [];

      const matchesSkill =
        skillFilter === "all" ||
        skills.some(
          (skill) =>
            (skill.status || "").toLowerCase() === skillFilter
        );

      return matchesSearch && matchesSkill;
    });
  }, [students, search, skillFilter]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "N/A"
      : parsedDate.toLocaleDateString("en-IN");
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="admin-students-page">
        <div className="students-message">
          <h2>Access Denied</h2>
          <p>Only administrators can access this page.</p>
          <Link to="/login">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-students-page">
      
      <main className="students-content">
        <div className="students-heading">
          <div>
            <p className="students-eyebrow">ADMIN PANEL</p>
            <h1>Registered Students</h1>
            <p>
              View students, review skills and manage account access.
            </p>
          </div>

          <Link
            to="/admin-dashboard"
            className="students-back-link"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <section className="students-summary">
          <div className="students-summary-icon">👥</div>
          <div>
            <p>Total Registered Students</p>
            <h2>{loading ? "..." : students.length}</h2>
            <span>Students registered on SkillSwap</span>
          </div>
        </section>

        <section className="students-list-card">
          <div className="students-list-heading">
            <div>
              <h2>Student Directory</h2>
              <p>
                Search students, review skills and manage their status.
              </p>
            </div>

            <span className="students-count">
              {filteredStudents.length} results
            </span>
          </div>

          <div className="students-filters">
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email..."
              aria-label="Search students by name or email"
            />

            <select
              value={skillFilter}
              onChange={(event) => setSkillFilter(event.target.value)}
              aria-label="Filter students by skill status"
            >
              <option value="all">All students</option>
              <option value="approved">Has approved skills</option>
              <option value="pending">Has pending skills</option>
              <option value="rejected">Has rejected skills</option>
            </select>
          </div>

          {message && (
            <p className="student-action-success" role="status">
              {message}
            </p>
          )}

          {loading ? (
            <p className="students-message-text">
              Loading students...
            </p>
          ) : error ? (
            <div className="students-message">
              <h3>Notice</h3>
              <p>{error}</p>
              <button
                type="button"
                className="student-retry-btn"
                onClick={() => {
                  setError("");
                  setLoading(true);
                  fetchStudents();
                }}
              >
                Retry
              </button>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="students-empty">
              <span>🔎</span>
              <h3>No students found</h3>
              <p>
                Try another name, email or skill-status filter.
              </p>
            </div>
          ) : (
            <div className="students-table-wrapper">
              <table className="students-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Skills</th>
                    <th>Joined Date</th>
                    <th>Account Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map((student) => {
                    const skills = Array.isArray(student.skills)
                      ? student.skills
                      : [];

                    const isBlocked = student.isBlocked === true;

                    return (
                      <tr key={student._id}>
                        <td>
                          <div className="student-name-cell">
                            <span className="student-avatar">
                              {(student.name || "S")
                                .trim()
                                .charAt(0)
                                .toUpperCase()}
                            </span>
                            <strong>
                              {student.name || "Unnamed Student"}
                            </strong>
                          </div>
                        </td>

                        <td>{student.email || "N/A"}</td>

                        <td>
                          {skills.length === 0 ? (
                            <span className="student-muted">
                              No skills added
                            </span>
                          ) : (
                            <div className="student-skill-list">
                              {skills.map((skill, index) => (
                                <span
                                  key={`${student._id}-${skill.name}-${index}`}
                                  className={`student-skill-tag ${
                                    (skill.status || "pending").toLowerCase()
                                  }`}
                                >
                                  {skill.name || "Skill"} ·{" "}
                                  {skill.status || "Pending"}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>

                        <td>{formatDate(student.createdAt)}</td>

                        <td>
                          <span
                            className={`student-account-status ${
                              isBlocked ? "blocked" : "active"
                            }`}
                          >
                            {isBlocked ? "Blocked" : "Active"}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className={`student-block-btn ${
                              isBlocked ? "unblock" : "block"
                            }`}
                            disabled={updatingId === student._id}
                            onClick={() => toggleBlock(student)}
                          >
                            {updatingId === student._id
                              ? "Updating..."
                              : isBlocked
                              ? "Unblock"
                              : "Block"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="students-footer">
          SkillSwap Admin Panel · Student Directory
        </footer>
      </main>
    </div>
  );
}

export default AdminStudents;