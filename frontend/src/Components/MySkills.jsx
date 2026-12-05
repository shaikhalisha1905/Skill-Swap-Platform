import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../Style/MySkills.css";

function MySkills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  // Fetch user's skills
  const fetchSkills = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      if (!user || !user._id) {
        setError("Please login first.");
        setLoading(false);
        return;
      }

      const response = await fetch(
        `http://localhost:5000/api/skills/my-skills/${user._id}`
      );

      const data = await response.json();

      if (response.ok) {
        setSkills(data);
      } else {
        setError(data.message || "Failed to load skills.");
      }
    } catch (error) {
      console.error(error);
      setError("Server error. Please try again.");
    }

    setLoading(false);
  };


  // Load skills when page opens
  useEffect(() => {
    fetchSkills();
  }, []);


  // Delete skill
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this skill?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/skills/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSkills(
          skills.filter((skill) => skill._id !== id)
        );
      } else {
        alert(data.message || "Failed to delete skill.");
      }
    } catch (error) {
      console.error(error);
      alert("Server error. Please try again.");
    }
  };


  return (
    <div className="my-skills-page">

      {/* MAIN CONTENT */}

      <main className="my-skills-container">

        <div className="my-skills-header">

          <div>
            <h1>My Skills</h1>

            <p>
              Skills you have added to SkillSwap.
            </p>
          </div>

          <Link
            to="/add-skill"
            className="add-skill-btn"
          >
            + Add Skill
          </Link>

        </div>


        {/* LOADING */}

        {loading && (
          <div className="status-message">
            Loading your skills...
          </div>
        )}


        {/* ERROR */}

        {!loading && error && (
          <div className="status-message error">
            {error}
          </div>
        )}


        {/* NO SKILLS */}

        {!loading && !error && skills.length === 0 && (
          <div className="empty-skills">

            <div className="empty-icon">
              +
            </div>

            <h2>No Skills Added Yet</h2>

            <p>
              Add your first skill and let others know
              what you can share.
            </p>

            <Link
              to="/add-skill"
              className="empty-add-btn"
            >
              Add Your First Skill
            </Link>

          </div>
        )}


        {/* SKILLS */}

        {!loading && !error && skills.length > 0 && (

          <div className="skills-grid">

            {skills.map((item) => (

              <div
                className="skill-card"
                key={item._id}
              >

                {/* TOP */}

         <div className="skill-card-top">

  <div className="skill-icon">
    {item.skill.charAt(0).toUpperCase()}
  </div>

  <div className="skill-actions">

    <button
      className="update-btn"
      onClick={() =>
        navigate(`/update-skill/${item._id}`)
      }
      title="Update Skill"
    >
      UPDATE
    </button>

    <button
      className="delete-btn"
      onClick={() =>
        handleDelete(item._id)
      }
      title="Delete Skill"
    >
      DELETE
    </button>

  </div>

</div>

                {/* SKILL NAME */}

                <h2>{item.skill}</h2>


                {/* CATEGORY */}

                <span className="category-badge">
                  {item.category}
                </span>


                {/* STATUS */}

                <div className="skill-status">

                  <strong>Status:</strong>

                  <span
                    className={`status-badge ${item.status?.toLowerCase()}`}
                  >
                    {item.status || "Pending"}
                  </span>

                </div>


                {/* DESCRIPTION */}

                <p className="skill-description">

                  <b>Description :</b>
                  <br />

                  {item.description}

                </p>


                {/* ADDITIONAL INFORMATION */}

                {item.additionalInfo && (

                  <div className="additional-info-display">

                    <b>Additional Information:</b>

                    <p>
                      {item.additionalInfo}
                    </p>

                  </div>

                )}


                {/* DOCUMENT */}

                {item.document && (

                  <div className="document-display">

                    <b>Uploaded Document:</b>

                    <a
                      href={`http://localhost:5000/uploads/${item.document}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      📄 View Document
                    </a>

                  </div>

                )}


                {/* DATE */}

                <div className="skill-date">

                  Added on{" "}

                  {new Date(
                    item.createdAt
                  ).toLocaleDateString()}

                </div>

              </div>

            ))}

          </div>

        )}

      </main>

    </div>
  );
}

export default MySkills;