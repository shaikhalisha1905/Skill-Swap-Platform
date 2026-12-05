
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../Style/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);

  const [search, setSearch] = useState("");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedSkill, setSelectedSkill] = useState(null);

  const [showExchange, setShowExchange] = useState(false);
  const [mySkills, setMySkills] = useState([]);
  const [selectedOfferedSkill, setSelectedOfferedSkill] = useState("");

  // ===============================
  // GET APPROVED STUDENTS
  // ===============================

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/skills/approved"
      );

      const data = await response.json();

      if (response.ok) {
        setStudents(data);
      }
    } catch (error) {
      console.error("Fetch students error:", error);
    } finally {
      setLoadingStudents(false);
    }
  };

  // ===============================
  // SEARCH STUDENTS
  // ===============================

  const filteredStudents = students.filter((item) => {
    const searchText = search.toLowerCase().trim();

    return (
      item.skill?.toLowerCase().includes(searchText) ||
      item.category?.toLowerCase().includes(searchText) ||
      item.userId?.name?.toLowerCase().includes(searchText)
    );
  });

  // ===============================
  // LOGIN CHECK
  // ===============================

  const checkLogin = () => {
    let user = null;

    try {
      user = JSON.parse(localStorage.getItem("user") || "null");
    } catch (error) {
      console.error("User data error:", error);
    }

    if (!user?._id) {
      alert("Please login first.");
      navigate("/login");
      return null;
    }

    return user;
  };

  // ===============================
  // SEND NOTES REQUEST
  // ===============================

  const sendRequest = async (requestType, skill) => {
    const user = checkLogin();

    if (!user) return;

    try {
      const response = await fetch(
        "http://localhost:5000/api/exchange/send",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sender: user._id,
            requestedSkill: skill._id,
            requestType: requestType,
            offeredSkill: null,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Request sent successfully.");
      } else {
        alert(data.message || "Unable to send request.");
      }
    } catch (error) {
      console.error(error);
      alert("Server error.");
    }
  };

  // ===============================
  // OPEN EXCHANGE MODAL
  // ===============================

  const openExchange = async (student, skill) => {
    const user = checkLogin();

    if (!user) return;

    setSelectedStudent(student);
    setSelectedSkill(skill);

    try {
      const response = await fetch(
        `http://localhost:5000/api/skills/my-skills/${user._id}`
      );

      const data = await response.json();

      if (response.ok) {
        const approved = data.filter(
          (item) => item.status === "Approved"
        );

        setMySkills(approved);
      } else {
        setMySkills([]);
      }
    } catch (error) {
      console.error("Fetch my skills error:", error);
      setMySkills([]);
    }

    setShowExchange(true);
  };

  // ===============================
  // SEND EXCHANGE REQUEST
  // ===============================

  const sendExchangeRequest = async () => {
    const user = checkLogin();

    if (!user) return;

    if (!selectedOfferedSkill) {
      alert("Please select a skill to offer in exchange.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/exchange/send",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sender: user._id,
            requestedSkill: selectedSkill._id,
            offeredSkill: selectedOfferedSkill,
            requestType: "Exchange",
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Exchange request sent successfully.");

        setShowExchange(false);
        setSelectedOfferedSkill("");
        setSelectedStudent(null);
        setSelectedSkill(null);
      } else {
        alert(
          data.message || "Unable to send exchange request."
        );
      }
    } catch (error) {
      console.error(error);
      alert("Server error.");
    }
  };

  // ===============================
  // CLOSE EXCHANGE MODAL
  // ===============================

  const closeExchange = () => {
    setShowExchange(false);
    setSelectedOfferedSkill("");
    setSelectedStudent(null);
    setSelectedSkill(null);
  };

  return (
    <div className="dashboard-page">

      <main className="dashboard-content">

        {/* =============================== */}
        {/* WELCOME */}
        {/* =============================== */}

        <section className="welcome">

          <div>

            <p className="dash-title">
              WELCOME TO SKILLSWAP
            </p>

            <h1>
              Learn. Share. <span>Grow.</span>
            </h1>

            <p>
              Discover students, learn new skills,
              and share what you know.
            </p>

            <Link
              to="/add-skill"
              className="primary-btn"
            >
              Add Your Skill
            </Link>

          </div>

        </section>

        {/* =============================== */}
        {/* FIND STUDENTS */}
        {/* =============================== */}

        <section className="students-dashboard-section">

          <h2 className="section-title">
            Find Students
          </h2>

          <p className="students-subtitle">
            Discover what other students can teach
            and what they want to learn.
          </p>

          {/* SEARCH STUDENTS */}

          <div className="dashboard-search-box">

            <span className="dashboard-search-icon">
              ⌕
            </span>

            <input
              type="text"
              placeholder="Search by student name, skill or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                className="dashboard-search-clear"
                onClick={() => setSearch("")}
              >
                ×
              </button>
            )}

          </div>

          {/* LOADING */}

          {loadingStudents && (
            <p className="request-message">
              Loading students...
            </p>
          )}

          {/* NO STUDENTS */}

          {!loadingStudents && filteredStudents.length === 0 && (
            <p className="request-message">
              {search
                ? "No matching students or skills found."
                : "No approved skills available yet."}
            </p>
          )}

          {/* STUDENT CARDS */}

          <div className="dashboard-student-grid">

            {filteredStudents.map((item) => {

              const loggedInUser = (() => {
                try {
                  return JSON.parse(
                    localStorage.getItem("user") || "null"
                  );
                } catch {
                  return null;
                }
              })();

              const loggedInUserId =
                loggedInUser?._id || loggedInUser?.id;

              const skillOwnerId =
                item.userId?._id || item.userId?.id;

              const ownSkill =
                loggedInUserId &&
                skillOwnerId &&
                loggedInUserId.toString() ===
                  skillOwnerId.toString();

              return (

                <div
                  className="dashboard-student-card"
                  key={item._id}
                >

                  <div className="dashboard-student-icon">
                    👤
                  </div>

                  <h3>
                    {item.userId?.name || "Student"}
                  </h3>

                  <span className="student-category">
                    {item.category}
                  </span>

                  <h4>
                    {item.skill}
                  </h4>

                  <p className="student-description">
                    {item.description}
                  </p>

                  {/* NOTES AVAILABILITY */}

                  <div className="notes-availability">
                    {item.document ? (
                      <span>📄 Notes Available</span>
                    ) : (
                      <span>📄 No Notes Uploaded</span>
                    )}
                  </div>

                  {/* CAN TEACH */}

                  <div className="student-preference">

                    <strong>
                      Can Teach:
                    </strong>

                    <p>
                      {item.userId?.skillsToTeach?.length
                        ? item.userId.skillsToTeach.join(" • ")
                        : "Not specified"}
                    </p>

                  </div>

                  {/* WANTS TO LEARN */}

                  <div className="student-preference">

                    <strong>
                      Wants to Learn:
                    </strong>

                    <p>
                      {item.userId?.skillsToLearn?.length
                        ? item.userId.skillsToLearn.join(" • ")
                        : "Not specified"}
                    </p>

                  </div>

                  {/* OWN SKILL */}

                  {ownSkill ? (

                    <div className="own-skill-label">
                      ✓ Your Skill
                    </div>

                  ) : (

                    <div className="request-buttons">

                      <button
                        onClick={() =>
                          sendRequest("Notes", item)
                        }
                      >
                        Get Notes
                      </button>

                      <button
                        onClick={() =>
                          openExchange(item.userId, item)
                        }
                      >
                        Skill Exchange
                      </button>

                    </div>

                  )}

                </div>

              );
            })}

          </div>

        </section>

      </main>

      {/* =============================== */}
      {/* EXCHANGE MODAL */}
      {/* =============================== */}

      {showExchange && (

        <div className="exchange-modal-overlay">

          <div className="exchange-modal">

            <button
              type="button"
              className="close-modal"
              onClick={closeExchange}
            >
              ×
            </button>

            <h2>
              Skill Exchange
            </h2>

            <p>
              You want to learn:
            </p>

            <strong>
              {selectedSkill?.skill}
            </strong>

            <p className="exchange-label">
              In exchange, you can teach:
            </p>

            {mySkills.length === 0 ? (

              <p className="no-offer-skill">
                You don't have any approved skills
                to offer.
              </p>

            ) : (

              <select
                value={selectedOfferedSkill}
                onChange={(e) =>
                  setSelectedOfferedSkill(e.target.value)
                }
              >

                <option value="">
                  Select your skill
                </option>

                {mySkills.map((skill) => (

                  <option
                    value={skill._id}
                    key={skill._id}
                  >
                    {skill.skill}
                  </option>

                ))}

              </select>

            )}

            <button
              className="send-exchange-btn"
              onClick={sendExchangeRequest}
              disabled={mySkills.length === 0}
            >
              Send Exchange Request
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default Dashboard;
