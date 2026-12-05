
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../Style/StudentDetails.css";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import "../Style/AdminDashboard.css";

const API = "http://localhost:5000/api/admin/dashboard";

const COLORS = ["#6554d9", "#e9b949", "#299764"];

function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!user || user.role !== "admin" || !user._id) {
        setError("Access denied. Admin only.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API}/${user._id}`);
        const result = await response.json();

        if (!response.ok) {
          setError(result.message || "Failed to load dashboard.");
          return;
        }

        setData(result);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        setError("Server se connect nahi ho pa raha. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (!user || user.role !== "admin") {
    return (
      <div className="admin-dashboard-page">
        <div className="dashboard-error-card">
          <h2>Access Denied</h2>
          <p>Only administrators can access this page.</p>
          <Link to="/dashboard">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="admin-dashboard-page">
        <p className="dashboard-loading">
          Loading admin dashboard...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="admin-dashboard-page">
        <div className="dashboard-error-card">
          <h2>Unable to Load Dashboard</h2>
          <p>{error || "Dashboard data unavailable."}</p>
          <Link to="/admin-approval">Open Skill Approval</Link>
        </div>
      </div>
    );
  }

  const {
    stats,
    students,
    allSkills = [],
    recentSkills,
    recentRequests,
  } = data;

  const skillChartData = [
    { name: "Approved", count: stats.approvedSkills },
    { name: "Pending", count: stats.pendingSkills },
    { name: "Rejected", count: stats.rejectedSkills },
  ];

  const requestChartData = [
    { name: "Accepted", value: stats.acceptedRequests },
    { name: "Pending", value: stats.pendingRequests },
    { name: "Rejected", value: stats.rejectedRequests },
  ];

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-IN");
  };

  const statusClass = (status) =>
    (status || "").toLowerCase();

  return (
    <div className="admin-dashboard-page">

      
      <main className="admin-dashboard-content">

        {/* HEADING */}

        <div className="admin-dashboard-heading">
          <div>
            <p className="admin-eyebrow">ADMIN PANEL</p>

            <h1>Dashboard Overview</h1>

            <p>
              Manage students, skills and skill swap requests.
            </p>
          </div>

          <Link
            to="/admin-approval"
            className="approval-shortcut"
          >
            Review Pending Skills
          </Link>
        </div>

        {/* MAIN STATISTICS */}

        <section className="admin-stat-grid">

          <div className="admin-stat-card purple-stat">
            <span className="admin-stat-icon">👥</span>
            <p>Total Students</p>
            <h2>{stats.totalStudents}</h2>
            <span>Registered students</span>
          </div>

          <div className="admin-stat-card blue-stat">
            <span className="admin-stat-icon">📚</span>
            <p>Total Skills</p>
            <h2>{stats.totalSkills}</h2>
            <span>All submitted skills</span>
          </div>

          <div className="admin-stat-card yellow-stat">
            <span className="admin-stat-icon">⏳</span>
            <p>Pending Skills</p>
            <h2>{stats.pendingSkills}</h2>
            <span>Waiting for approval</span>
          </div>

          <div className="admin-stat-card green-stat">
            <span className="admin-stat-icon">🔄</span>
            <p>Exchange Requests</p>
            <h2>{stats.exchangeRequests}</h2>
            <span>
              {stats.acceptedExchangeRequests} accepted
            </span>
          </div>

        </section>

        {/* SECONDARY STATISTICS */}

        <section className="admin-mini-stat-grid">

          <div className="admin-mini-stat">
            <span>Total Requests</span>
            <strong>{stats.totalRequests}</strong>
          </div>

          <div className="admin-mini-stat">
            <span>Approved Skills</span>
            <strong>{stats.approvedSkills}</strong>
          </div>

          <div className="admin-mini-stat">
            <span>Rejected Skills</span>
            <strong>{stats.rejectedSkills}</strong>
          </div>

          <div className="admin-mini-stat">
            <span>Learn Requests</span>
            <strong>{stats.learnRequests}</strong>
          </div>

          <div className="admin-mini-stat">
            <span>Notes Requests</span>
            <strong>{stats.notesRequests}</strong>
          </div>

        </section>

        {/* GRAPHS */}

        <section className="admin-graphs-grid">

          <div className="admin-chart-card">
            <div className="admin-chart-heading">
              <h2>Skills Overview</h2>
              <p>Skills by approval status</p>
            </div>

            <div className="admin-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={skillChartData}
                  margin={{
                    top: 15,
                    right: 10,
                    left: -15,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />

                  <Bar
                    dataKey="count"
                    name="Skills"
                    fill="#6554d9"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="admin-chart-card">
            <div className="admin-chart-heading">
              <h2>Request Status</h2>
              <p>Accepted, pending and rejected</p>
            </div>

            <div className="admin-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={requestChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    outerRadius={85}
                    label
                  >
                    {requestChartData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

        </section>

        {/* REQUEST TYPE SUMMARY */}

        <section className="admin-table-card">
          <div className="admin-section-heading">
            <div>
              <h2>Request Summary</h2>
              <p>Requests made by students</p>
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Request Type</th>
                  <th>Total</th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td>Learn</td>
                  <td>{stats.learnRequests}</td>
                </tr>

                <tr>
                  <td>Get Notes</td>
                  <td>{stats.notesRequests}</td>
                </tr>

                <tr>
                  <td>Skill Exchange</td>
                  <td>{stats.exchangeRequests}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* STUDENTS */}


{/* STUDENTS */}

        <section className="admin-table-card">
          <div className="admin-section-heading">
            <div>
              <h2>Student Details</h2>
              <p>All registered students</p>
            </div>

            <span className="admin-count-label">
              {students.length} students
            </span>
          </div>

          {students.length === 0 ? (
            <p className="admin-empty-message">
              No students registered yet.
            </p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Joined</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr key={student._id}>
                      <td>{student.name}</td>
                      <td>{student.email}</td>

                      <td>{formatDate(student.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>



<section className="admin-table-card student-details-section">

  <div className="admin-section-heading">
    <div>
      <h2>Student Skill Preferences Details</h2>
      <p>All registered students and their skills</p>
    </div>

    <span className="admin-count-label">
      {students.length} students
    </span>
  </div>

  {students.length === 0 ? (
    <p className="admin-empty-message">
      No students registered yet.
    </p>
  ) : (
    <div className="student-details-wrapper">
      <table className="student-details-table">

        <thead>
          <tr>
            <th>Student</th>
            <th>Email</th>
            <th>Skills Teaching</th>
            <th>Skills Offering</th>
            <th>Skills Wanting to Learn</th>
          </tr>
        </thead>

        <tbody>
          {students.map((student) => (
            <tr key={student._id}>

              <td className="student-name">
                {student.name}
              </td>

              <td className="student-email">
                {student.email}
              </td>

              <td>
                {student.skillsToTeach?.length > 0 ? (
                  <div className="student-skill-list">
                    {student.skillsToTeach.map((skill, index) => (
                      <span
                        className="student-skill-tag"
                        key={`${student._id}-teach-${index}`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="student-no-skill">None</span>
                )}
              </td>

              <td>
                {student.skills?.length > 0 ? (
                  <div className="student-skill-list">
                    {student.skills.map((skill, index) => (
                      <span
                        className="student-skill-tag"
                        key={`${student._id}-offer-${index}`}
                      >
                        {skill.name} ({skill.status})
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="student-no-skill">None</span>
                )}
              </td>

              <td>
                {student.skillsToLearn?.length > 0 ? (
                  <div className="student-skill-list">
                    {student.skillsToLearn.map((skill, index) => (
                      <span
                        className="student-skill-tag"
                        key={`${student._id}-learn-${index}`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="student-no-skill">None</span>
                )}
              </td>

            </tr>
          ))}
        </tbody>

      </table>
    </div>
  )}

</section>


        {/* ================================= */}
        {/*  SKILL MANAGEMENT */}
        {/* ================================= */}

        <section className="admin-table-card">

          <div className="admin-section-heading">
            <div>
              <h2>Skill Management</h2>
              <p>
                View all skills, teaching students and learning demand
              </p>
            </div>

            <span className="admin-count-label">
              {allSkills.length} skills
            </span>
          </div>

          {allSkills.length === 0 ? (
            <p className="admin-empty-message">
              No skills available yet.
            </p>
          ) : (
            <div className="admin-table-wrapper">

              <table className="admin-data-table">

                <thead>
                  <tr>
                    <th>Skill Name</th>
                    <th>Category</th>
                    <th>Students Teaching</th>
                    <th>Students Wanting to Learn</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {allSkills.map((skill) => (
                    <tr key={skill._id}>

                      

                      <td>
                        <strong>{skill.skill}</strong>
                      </td>

                      <td>{skill.category}</td>

                      <td>
                        {skill.teachingCount}
                      </td>

                      <td>
                        {skill.learningCount}
                      </td>

                      <td>
                        <span
                          className={`admin-status-tag ${statusClass(
                            skill.status
                          )}`}
                        >
                          {skill.status}
                        </span>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </section>

        {/* RECENT SKILLS */}

        <section className="admin-table-card">
          <div className="admin-section-heading">
            <div>
              <h2>Recent Skills</h2>
              <p>Latest skills submitted to the platform</p>
            </div>

            <Link to="/admin-approval">
              Manage approvals →
            </Link>
          </div>

          {recentSkills.length === 0 ? (
            <p className="admin-empty-message">
              No skills submitted yet.
            </p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Skill</th>
                    <th>Student</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {recentSkills.map((skill) => (
                    <tr key={skill._id}>
                      <td>{skill.skill}</td>

                      <td>
                        {skill.userId?.name || "Unknown"}
                      </td>

                      <td>
                        <span
                          className={`admin-status-tag ${statusClass(
                            skill.status
                          )}`}
                        >
                          {skill.status}
                        </span>
                      </td>

                      <td>{formatDate(skill.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* RECENT REQUESTS */}

        <section className="admin-table-card">
          <div className="admin-section-heading">
            <div>
              <h2>Recent Requests</h2>
              <p>Latest student requests</p>
            </div>
          </div>

          {recentRequests.length === 0 ? (
            <p className="admin-empty-message">
              No requests have been made yet.
            </p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>From</th>
                    <th>To</th>
                    <th>Skill</th>
                    <th>Type</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentRequests.map((request) => (
                    <tr key={request._id}>
                      <td>
                        {request.sender?.name || "Unknown"}
                      </td>

                      <td>
                        {request.receiver?.name || "Unknown"}
                      </td>

                      <td>
                        {request.requestedSkill?.skill || "Unavailable"}
                      </td>

                      <td>{request.requestType}</td>

                      <td>
                        <span
                          className={`admin-status-tag ${statusClass(
                            request.status
                          )}`}
                        >
                          {request.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* FOOTER */}

        <footer className="admin-dashboard-footer">
          SkillSwap Admin Panel
        </footer>

      </main>
    </div>
  );
}

export default AdminDashboard;
