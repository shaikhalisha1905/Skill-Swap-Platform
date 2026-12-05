
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../Style/Home.css";

function Home() {
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("User data error:", error);
      }
    }

    fetchApprovedSkills();
  }, []);

  // ==========================================
  // GET APPROVED SKILLS
  // ==========================================
  const fetchApprovedSkills = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/skills/approved"
      );

      const data = await response.json();

      if (response.ok) {
        setSkills(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // CHECK LOGIN
  // ==========================================
  const handleRequest = (type, skillId) => {
    if (!currentUser) {
      alert("Please login first to send a request.");
      navigate("/login");
      return;
    }

    alert(`${type} request selected.\nSkill ID: ${skillId}`);
  };

  // ==========================================
  // SEARCH
  // ==========================================
  const filteredSkills = skills.filter((item) => {
    const searchText = search.toLowerCase();

    return (
      item.skill?.toLowerCase().includes(searchText) ||
      item.category?.toLowerCase().includes(searchText) ||
      item.userId?.name?.toLowerCase().includes(searchText)
    );
  });

  return (
    <>
      {/* ================= HERO ================= */}

      <div className="home-page">
        <section className="home-hero">
          <h1>
            Learn. Share. <span>Swap Skills.</span>
          </h1>

          <p>
            Connect with students, share your skills,
            and learn something new from others.
          </p>
        </section>
      </div>

      {/* ================= WHAT YOU CAN DO ================= */}

      <section className="what-you-can-do">

        <h2 className="section-title">
          What You Can Do
        </h2>

        <div className="dashboard-cards">

          <Link to="/add-skill" className="dashboard-card">
            <div className="card-icon">＋</div>
            <h3>Add a Skill</h3>
            <p>
              Share the skills you can teach with other students.
            </p>
          </Link>

          <Link to="/requests" className="dashboard-card">
            <div className="card-icon">✓</div>
            <h3>Send Requests</h3>
            <p>
              Connect with students and request to learn their skills.
            </p>
          </Link>

          <Link to="/contact" className="dashboard-card">
            <div className="card-icon">★</div>
            <h3>Give Feedback</h3>
            <p>
              Share your feedback about the Skill Swap experience.
            </p>
          </Link>

        </div>
      </section>

      {/* ================= AVAILABLE STUDENTS ================= */}

      <div className="home-page">
        <section className="students-section">

          <h2>
            Available Students
          </h2>

          <p className="section-subtitle">
            Explore skills shared by our students.
          </p>

          {/* SEARCH */}

          <input
            type="text"
            className="home-search"
            placeholder="Search student or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {loading && (
            <p className="home-message">
              Loading students...
            </p>
          )}

          {!loading && filteredSkills.length === 0 && (
            <p className="home-message">
              No approved skills found.
            </p>
          )}

          {/* STUDENT CARD GRID */}

          <div className="student-grid">

            {filteredSkills.map((item) => {

              const loggedInUserId =
                currentUser?._id || currentUser?.id;

              const skillOwnerId = item.userId?._id;

              const isOwnSkill =
                loggedInUserId &&
                skillOwnerId &&
                loggedInUserId.toString() ===
                  skillOwnerId.toString();

              return (
                <div
                  className="student-card"
                  key={item._id}
                >

                  <div className="student-icon">
                    👤
                  </div>

                  <h3>
                    {item.userId?.name || "Student"}
                  </h3>

                  <span className="skill-category">
                    {item.category}
                  </span>

                  <h4>
                    {item.skill}
                  </h4>

                  <p>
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

                  {/* ADDITIONAL INFO */}

                  {item.additionalInfo && (
                    <div className="additional-home-info">
                      <strong>Additional Info:</strong>
                      <br />
                      {item.additionalInfo}
                    </div>
                  )}

                  {/* OWN SKILL */}

                  {isOwnSkill ? (

                    <div className="own-skill-label">
                      ✓ Your Skill
                    </div>

                  ) : (

                    <div className="request-buttons">

                      <button
                        onClick={() =>
                          handleRequest("Notes", item._id)
                        }
                      >
                        Get Notes
                      </button>

                      <button
                        onClick={() =>
                          handleRequest("Exchange", item._id)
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
      </div>
    </>
  );
}

export default Home;
